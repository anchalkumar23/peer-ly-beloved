import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowLeft, X } from "lucide-react";
import { api, errMsg, wordCount } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Btn, Logo, Splash } from "@/components/scrap/Scrap";
import { WelcomeStep, NameStep, PhotoStep, TeamStep, FactsStep } from "./journey/ProfileSteps";
import { QuestionStep } from "./journey/QuestionStep";
import { NoteStep, ConsentStep } from "./journey/EndSteps";
import "./journey/journey.css";

const PROFILE_STEPS = ["welcome", "name", "photo", "team", "facts"];
const PROFILE_FIELDS = {
  name: ["display_name"],
  team: ["team"],
  facts: ["fun_fact", "obsession"],
  note: ["welcome_note"],
};

function profileDraft(profile, name) {
  return {
    display_name: profile.display_name || name || "",
    team: profile.team || "",
    fun_fact: profile.fun_fact || "",
    obsession: profile.obsession || "",
    welcome_note: profile.welcome_note || "",
  };
}

function answerIssue(question, answer) {
  const selected = (answer?.selected || []).map(id => question.options.find(option => option.id === id));
  if (!selected.length || answer?.skipped || selected.some(option => !option)) {
    return question.multi ? "Choose at least one answer to continue." : "Choose an answer to continue.";
  }
  if (selected.some(option => option.write_in) && !answer.other?.trim()) return "Write in your answer to continue.";
  return "";
}

async function putRetry(url, body) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await api.put(url, body, { timeout: 8000 });
    } catch (error) {
      if (attempt === 2 || (error.response && error.response.status < 500)) throw error;
      await new Promise(resolve => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
}

function journeyMessage(value) {
  if (value <= .25) return "Let’s get unnecessarily specific about you.";
  if (value < .5) return "We’re past the small talk now.";
  if (value < .8) return "This is going surprisingly well.";
  return "A few more nosy questions.";
}

export default function Journey() {
  const { user, setUser } = useAuth();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const requestedStep = useRef(params.get("step"));
  const [quiz, setQuiz] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState({});
  const [answers, setAnswers] = useState({});
  const [discoverable, setDiscoverable] = useState(false);
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [cropping, setCropping] = useState(false);
  const [canScroll, setCanScroll] = useState(false);
  const scrollArea = useRef(null);
  const content = useRef(null);
  const saving = useRef(false);
  const draftTimer = useRef(null);
  const draftWrite = useRef(Promise.resolve());

  useEffect(() => () => clearTimeout(draftTimer.current), []);

  useEffect(() => {
    let cancelled = false;
    setLoadError("");
    Promise.all([api.get("/questions", { timeout: 8000 }), api.get("/auth/me", { timeout: 8000 })])
      .then(([{ data: questions }, { data: me }]) => {
        if (cancelled) return;
        const saved = me.profile || {};
        const savedAnswers = saved.answers || {};
        const fields = profileDraft(saved, me.display_name);
        const steps = [...PROFILE_STEPS, ...questions.map(q => `q:${q.id}`), "note", "consent"];
        const firstGap = steps.findIndex(key => {
          if (key.startsWith("q:")) {
            const question = questions.find(q => `q:${q.id}` === key);
            return answerIssue(question, savedAnswers[question.id]);
          }
          return PROFILE_FIELDS[key]?.some(field => !fields[field].trim());
        });
        const requested = parseInt(requestedStep.current, 10);
        const resume = Number.isFinite(requested) ? requested : saved.step || 0;
        const last = firstGap === -1 ? steps.length - 1 : firstGap;
        setProfile(saved);
        setDraft(fields);
        setAnswers(savedAnswers);
        setDiscoverable(!!saved.discoverable);
        setPhone(saved.phone_number || "");
        setStep(Math.max(0, Math.min(resume, last)));
        setQuiz({ questions, steps });
      })
      .catch(error => {
        if (!cancelled) setLoadError(errMsg(error, "We couldn’t load your quiz. Try again."));
      });
    return () => { cancelled = true; };
  }, [loadAttempt]);

  useEffect(() => {
    if (!quiz) return undefined;
    const area = scrollArea.current;
    const update = () => setCanScroll(area.scrollHeight - area.clientHeight - area.scrollTop > 8);
    const observer = new ResizeObserver(update);
    observer.observe(area);
    observer.observe(content.current);
    area.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      area.removeEventListener("scroll", update);
    };
  }, [quiz]);

  if (loadError) return (
    <main className="mx-auto max-w-md px-5 py-12">
      <p role="alert" className="mb-4">{loadError}</p>
      <Btn onClick={() => setLoadAttempt(count => count + 1)}>Try again</Btn>
    </main>
  );
  if (!quiz) return <Splash />;

  const { questions, steps } = quiz;
  const key = steps[step];
  const editing = !!profile.completed_at;
  const qIndex = step - PROFILE_STEPS.length;
  const question = key.startsWith("q:") ? questions[qIndex] : null;
  const answer = question && answers[question.id];
  const issue = question ? answerIssue(question, answer) : "";
  const requiredFields = PROFILE_FIELDS[key] || [];
  const canNext = !issue && requiredFields.every(field => draft[field]?.trim()) &&
    (key !== "note" || wordCount(draft.welcome_note) > 0);
  const progress = (step + 1) / steps.length;

  function changeStep(index) {
    setStep(index);
    setParams({ step: String(index) }, { replace: true });
    scrollArea.current.scrollTop = 0;
  }

  function scheduleDraft(url, payload) {
    clearTimeout(draftTimer.current);
    if (!payload) return;
    draftTimer.current = setTimeout(() => {
      draftWrite.current = draftWrite.current
        .then(() => api.put(url, payload, { timeout: 5000 }))
        .catch(() => {});
    }, 500);
  }

  function set(patch) {
    const next = { ...draft, ...patch };
    setSaveError("");
    setDraft(next);
    scheduleDraft("/profile", Object.fromEntries(requiredFields.map(field => [field, next[field]])));
  }

  function onAnswer(updated) {
    setSaveError("");
    setAnswers(current => ({ ...current, [question.id]: updated }));
    scheduleDraft(`/profile/answers/${question.id}`, answerIssue(question, updated) ? null : {
      selected: updated.selected, other: updated.other, followup: updated.followup,
    });
  }

  async function saveAndNavigate(destination) {
    if (saving.current || (destination === step + 1 && !canNext)) return;
    saving.current = true;
    setBusy(true);
    setSaveError("");
    clearTimeout(draftTimer.current);
    try {
      await draftWrite.current;
      if (key === "consent" && destination === step + 1) {
        const { data } = await api.post("/profile/complete", { discoverable, phone_number: phone }, { timeout: 12000 });
        setUser(current => ({ ...current, profile: data }));
        nav("/reveal", { replace: true });
        return;
      }

      const exiting = destination === "exit";
      const target = exiting ? step : destination;
      const patch = Object.fromEntries(requiredFields.filter(field => draft[field]?.trim())
        .map(field => [field, draft[field]]));
      if (question && !issue) {
        const { data } = await putRetry(`/profile/answers/${question.id}`, {
          selected: answer.selected, other: answer.other, followup: answer.followup, step: target,
        });
        setAnswers(current => ({ ...current, [question.id]: data.answer }));
        if (exiting) setUser(current => ({ ...current, profile: { ...profile, answers: { ...answers, [question.id]: data.answer }, step: target } }));
      } else {
        const { data } = await putRetry("/profile", { ...patch, step: target });
        setProfile(data);
        if (exiting) setUser(current => ({ ...current, profile: data }));
      }
      if (exiting) nav("/me");
      else changeStep(target);
    } catch (error) {
      const detail = error.response?.data?.detail;
      if (detail?.question_id) {
        const missingIndex = steps.indexOf(`q:${detail.question_id}`);
        if (missingIndex !== -1) changeStep(missingIndex);
      }
      setSaveError(detail?.message || errMsg(error, "We couldn’t save your progress. Your answer is still here. Try again."));
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  const body = question
    ? <QuestionStep q={question} answer={answer} onChange={onAnswer} index={qIndex + 1} total={questions.length} />
    : {
      welcome: <WelcomeStep name={draft.display_name} questionCount={questions.length} />,
      name: <NameStep draft={draft} set={set} />,
      photo: <PhotoStep profile={profile} onProfile={setProfile} name={draft.display_name} onCropping={setCropping} />,
      team: <TeamStep draft={draft} set={set} />,
      facts: <FactsStep draft={draft} set={set} />,
      note: <NoteStep draft={draft} set={set} profile={profile} />,
      consent: <ConsentStep discoverable={discoverable} setDiscoverable={setDiscoverable} phone={phone} setPhone={setPhone} />,
    }[key];

  const nextLabel = {
    welcome: "Let’s go →",
    photo: profile.photo_url ? "Next →" : "Continue without photo →",
    consent: "Reveal my personality",
  }[key] || "Next →";

  return (
    <div className="journey-layout">
      <header className="journey-header">
        <div className="journey-inner">
          <div className="journey-header-line">
            <Logo />
            <div className="flex items-center gap-2">
              <span className="font-mono-x text-xs text-[#5C5C66]" data-testid="journey-step-count">{step + 1}/{steps.length}</span>
              {user.admin_role && !editing && <Btn size="sm" variant="paper" onClick={() => nav("/admin")} data-testid="journey-admin-link">Admin</Btn>}
              {editing && <button type="button" aria-label="Save and exit" disabled={busy} data-testid="journey-exit-btn"
                onClick={() => saveAndNavigate("exit")} className="h-11 w-11 grid place-items-center rounded-full brutal-sm bg-white"><X className="h-4 w-4" /></button>}
            </div>
          </div>
          <p data-testid="journey-progress" className="journey-progress" role="progressbar" aria-valuemin={0}
            aria-valuemax={steps.length} aria-valuenow={step + 1} aria-label={`Step ${step + 1} of ${steps.length}`}>
            {journeyMessage(progress)}
          </p>
        </div>
      </header>
      <main className="journey-scroll" ref={scrollArea} aria-label="Questionnaire">
        <div className="journey-inner journey-content" ref={content}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.section key={key} initial={{ opacity: .6 }} animate={{ opacity: 1 }} exit={{ opacity: .6 }}
              transition={{ duration: .14 }} data-testid={`journey-step-${key.replace(":", "-")}`} aria-busy={busy}>
              <fieldset disabled={busy} className="min-w-0">{body}</fieldset>
            </motion.section>
          </AnimatePresence>
        </div>
      </main>
      <footer className="journey-footer">
        <div className="journey-inner">
          {saveError && <p role="alert" className="journey-error">{saveError}</p>}
          {canScroll && (
            <button type="button" className="journey-more" onClick={() => {
              const area = scrollArea.current;
              const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              area.scrollBy({ top: area.clientHeight * .75, behavior: reduced ? "auto" : "smooth" });
            }}>
              <ArrowDown size={16} aria-hidden="true" /> More below
            </button>
          )}
          {key === "photo" && cropping ? (
            <p className="text-center text-sm font-bold py-3" data-testid="journey-crop-hint">Tap “Use this” to save your photo.</p>
          ) : (
            <div className="journey-actions">
              {step > 0 && (
                <Btn variant="paper" className="!px-0 w-[52px] shrink-0" aria-label="Back" disabled={busy}
                  onClick={() => saveAndNavigate(step - 1)} data-testid="journey-back-btn"><ArrowLeft size={20} /></Btn>
              )}
              {issue && <p id="journey-answer-hint" className="journey-answer-hint">{issue}</p>}
              <Btn className="journey-next" disabled={!canNext} loading={busy} aria-describedby={issue ? "journey-answer-hint" : undefined}
                onClick={() => saveAndNavigate(step + 1)} data-testid="journey-next-btn">{busy ? "Saving…" : nextLabel}</Btn>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
