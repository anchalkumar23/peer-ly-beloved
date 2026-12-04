import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { PersonalityArt } from "@/components/beloved/PersonalityArt";
import { Sticker } from "@/components/scrap/Scrap";

const SECTION_META = {
  everyday: { title: "Your everyday", color: "yellow", emoji: "☀️" },
  pop: { title: "Pop culture brain", color: "pink", emoji: "📺" },
  out: { title: "Out and about", color: "mint", emoji: "🗺️" },
  work: { title: "At work", color: "blue", emoji: "💼" },
  you: { title: "Very you", color: "purple", emoji: "✨" },
};
export { SECTION_META };

const COMPANIONS = {
  everyday: "soft_landing",
  pop: "rabbit_hole",
  out: "side_quest",
  work: "group_chat",
  you: "soft_landing",
};

const Tick = ({ selected, multi, className = "" }) => (
  <span className={`shrink-0 h-6 w-6 grid place-items-center border-2 border-[#1E1E24] ${multi ? "!rounded-[5px]" : "rounded-full"} ${selected ? "bg-[#FF5A5F]" : "bg-white"} ${className}`}>
    <AnimatePresence>{selected && <motion.span initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}><Check className="h-4 w-4 text-white" strokeWidth={3} /></motion.span>}</AnimatePresence>
  </span>
);

const Option = ({ option, selected, multi, onToggle }) => (
  <button
    type="button"
    aria-pressed={selected}
    data-testid={`option-${option.id}`}
    onClick={onToggle}
    className={`w-full min-w-0 overflow-hidden rounded-xl border text-left
      ${selected ? "border-[#a63f30] bg-[#f8e1aa]" : "border-[#cfc4b2] bg-white hover:bg-amber-50"}`}
  >
    {option.image && <img src={option.image} alt="" loading="lazy" className="journey-choice-image" />}
    <span className="journey-choice">
      {!option.image && <span className="journey-choice-icon shrink-0 text-lg" aria-hidden>{option.emoji}</span>}
      <span className="min-w-0 flex-1 break-words text-sm font-semibold leading-snug">{option.label}</span>
      <Tick selected={selected} multi={multi} />
    </span>
  </button>
);

export const QuestionStep = ({ q, answer, onChange, index, total }) => {
  const selected = answer?.selected || [];
  const meta = SECTION_META[q.section];
  const writeIn = q.options.find(option => option.write_in && selected.includes(option.id));

  function toggle(option) {
    let next;
    if (!q.multi || option.exclusive) next = [option.id];
    else if (selected.includes(option.id)) next = selected.filter(id => id !== option.id);
    else next = [...selected.filter(id => q.options.some(item => item.id === id && !item.exclusive)), option.id];
    onChange({ ...answer, selected: next, skipped: false });
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <Sticker color={meta.color} rotate={-2}>{meta.emoji} {meta.title}</Sticker>
        <div className="flex items-center gap-2">
          <PersonalityArt id={COMPANIONS[q.section]} reaction={selected.join(":")} className="h-9 w-12 object-contain" />
          <span className="font-mono-x text-xs text-[#5C5C66]" data-testid="question-counter">Q{index}/{total}</span>
        </div>
      </div>
      <h2 id="journey-question" className="mt-4 font-hand text-[clamp(1.75rem,4vw,2.6rem)] leading-[1.08]" data-testid="question-prompt">{q.prompt}</h2>
      <p className="my-3 text-sm text-[#5C5C66]">{q.multi ? "Choose one or more." : "Choose one."}</p>
      <div role="group" aria-labelledby="journey-question" className="journey-options">
        {q.options.map(option => (
          <Option key={option.id} option={option} multi={q.multi}
            selected={selected.includes(option.id)} onToggle={() => toggle(option)} />
        ))}
      </div>
      {writeIn && (
        <label className="journey-write-in block mt-4">
          <span className="text-sm font-bold">Write in your answer</span>
          <input data-testid={`writein-${q.id}`} value={answer?.other || ""} maxLength={80} required
            onChange={event => onChange({ ...answer, other: event.target.value })}
            placeholder={q.id === "area" ? "City and area, e.g. Pune, Baner" : "Your answer"}
            className="mt-2 w-full h-12 rounded-xl border border-[#cfc4b2] bg-white px-3 focus:bg-amber-50" />
        </label>
      )}
      {q.followup && selected.length > 0 && (
        <label className="journey-write-in block mt-4">
          <span className="text-sm font-bold">{q.followup.prompt}</span>
          <input data-testid={`followup-${q.id}`} value={answer?.followup || ""} maxLength={q.followup.max}
            onChange={event => onChange({ ...answer, followup: event.target.value })}
            placeholder={q.followup.placeholder} className="mt-2 w-full h-12 rounded-xl border border-[#cfc4b2] bg-white px-3 focus:bg-amber-50" />
        </label>
      )}
    </div>
  );
};
