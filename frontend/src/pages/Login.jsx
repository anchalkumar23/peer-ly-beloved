import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowUp, ArrowUpRight, Asterisk, BookOpen, Trophy } from "lucide-react";
import { toast } from "sonner";
import { api, BACKEND, errMsg } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import LifeGallery, { lifeImage } from "@/components/beloved/LifeGallery";
import "./beloved.css";

const ERRORS = {
  domain: "That account isn't a @wearescribbld.com one.",
  tenant: "That account belongs to a different organisation.",
  failed: "Microsoft sign-in didn't finish.",
  departed: "This account is no longer active. Talk to HR if that's a mistake.",
};

const MsIcon = () => (
  <svg viewBox="0 0 21 21" width="20" height="20" aria-hidden="true">
    <path fill="#F25022" d="M1 1h9v9H1z" /><path fill="#7FBA00" d="M11 1h9v9h-9z" />
    <path fill="#00A4EF" d="M1 11h9v9H1z" /><path fill="#FFB900" d="M11 11h9v9h-9z" />
  </svg>
);

function CoverCharacters() {
  return (
    <figure className="beloved-cover" aria-hidden="true">
      <span className="cover-note cover-note-left">same humour?</span>
      <img src={lifeImage("familiar-strangers")} alt="" width="1200" height="598" fetchPriority="high" />
      <span className="cover-note cover-note-right">same snacks?</span>
    </figure>
  );
}

function HowItWorks() {
  return (
    <section className="beloved-bound beloved-process" aria-labelledby="process-title">
      <h2 id="process-title">Making friends,<br /><em>minus the small talk.</em></h2>
      <ol>
        <li><h3>Tell us about you</h3><p>Your likes, dislikes, and oddly specific opinions.</p></li>
        <li><h3>Meet yourself</h3><p>Get a little personality card that feels like you.</p></li>
        <li><h3>Meet your people</h3><p>Find the colleagues you might just click with.</p></li>
      </ol>
      <p className="beloved-participation">Taking part is optional. Your answers are for matching, and you decide whether coworkers can discover your card.</p>
    </section>
  );
}

function Clubs() {
  return (
    <section className="beloved-clubs" id="clubs" aria-labelledby="club-title">
      <div className="beloved-bound club-layout">
        <div>
          <h2 id="club-title">Find your <em>thing.</em></h2>
          <p>Two clubs Scribbld is dreaming up. Which one sounds like you?</p>
        </div>
        <ul className="club-list">
          <li>
            <BookOpen aria-hidden="true" />
            <div><h3>Book Club</h3><p>One good read, plenty to talk about. Meet up once a month to compare notes.</p></div>
          </li>
          <li>
            <Trophy aria-hidden="true" />
            <div><h3>Athletics Club</h3><p>Cricket, pickleball, padel or badminton. A reason to get moving together after work.</p></div>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default function Login() {
  const { user, config, refresh } = useAuth();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const err = Object.hasOwn(ERRORS, params.get("auth_error")) ? ERRORS[params.get("auth_error")] : null;
  const microsoftLogin = `${BACKEND}/api/auth/login`;
  const startUrl = config?.microsoft ? microsoftLogin : "#sign-in";

  async function devLogin(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.post("/auth/dev-login", { email, name });
      const signedIn = await refresh();
      if (!signedIn) {
        toast.error("We couldn't start your session. Try signing in again.");
        return;
      }
      nav("/", { replace: true });
    } catch (exception) {
      toast.error(errMsg(exception));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="beloved">
      <a className="beloved-skip" href="#main">Skip to content</a>
      <header className="beloved-header" id="top">
        <div className="beloved-bound beloved-header-inner">
          <a className="beloved-wordmark" href="#main" aria-label="Peer-ly Beloved home">
            <Asterisk size={27} aria-hidden="true" /> <span>peer-ly <em>beloved.</em></span>
          </a>
          <nav aria-label="Welcome">
            <a href="#life">Life at Scribbld</a>
            <a href="#clubs">Clubs</a>
          </nav>
          {user ? (
            <Link className="beloved-header-action" to="/me">My card <ArrowUpRight size={15} aria-hidden="true" /></Link>
          ) : config?.microsoft ? (
            <a className="beloved-header-action" href={microsoftLogin}>Sign in <ArrowUpRight size={15} aria-hidden="true" /></a>
          ) : (
            <a className="beloved-header-action" href="#sign-in">Sign in <ArrowUpRight size={15} aria-hidden="true" /></a>
          )}
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="beloved-bound beloved-hero" aria-labelledby="welcome-title">
          <div className="beloved-intro">
            <h1 id="welcome-title" data-testid="login-title">New job.<br /><em>Familiar strangers.</em></h1>
            <p>Somewhere at Scribbld is someone who likes the same weird stuff you do. Let’s find them.</p>
            <div className="beloved-hero-actions">
              {user ? (
                <Link to="/people" className="beloved-primary" data-testid="find-my-people">
                  Find My People <ArrowUpRight size={19} aria-hidden="true" />
                </Link>
              ) : (
                <a href={startUrl} className="beloved-primary" data-testid="find-my-people">
                  Find My People <ArrowUpRight size={19} aria-hidden="true" />
                </a>
              )}
              {!user && (
                <button className="beloved-microsoft" type="button" data-testid="ms-signin-btn" disabled={!config?.microsoft}
                  onClick={() => window.location.assign(microsoftLogin)}>
                  <MsIcon /> Sign in with Microsoft
                </button>
              )}
            </div>
            {!user && config?.microsoft && <p className="beloved-auth-note">Use your Scribbld Microsoft account.</p>}
            {!user && err && <p className="beloved-error" role="alert" data-testid="login-error">{err}</p>}
            {!user && config && !config.microsoft && (
              <p className="beloved-auth-note" role="status">
                {config.dev_login ? "Use preview sign-in below to try the app." : "Microsoft sign-in is unavailable. Contact your Scribbld admin for help."}
              </p>
            )}
          </div>
          <CoverCharacters />
          <a href="#life" className="beloved-down" aria-label="Explore life at Scribbld"><ArrowDown size={22} aria-hidden="true" /></a>
        </section>

        <div className="beloved-strip">Good people <Asterisk size={19} aria-hidden="true" /> Odd habits <Asterisk size={19} aria-hidden="true" /> Excellent company</div>
        <HowItWorks />
        <LifeGallery />
        <Clubs />

        {(user || config?.microsoft) && (
          <section className="beloved-bound beloved-closing" aria-labelledby="closing-title">
            <h2 id="closing-title">You already work here.<br /><em>Now find your people.</em></h2>
            {user ? (
              <Link to="/people" className="beloved-primary">Find My People <ArrowUpRight size={18} aria-hidden="true" /></Link>
            ) : (
              <a href={startUrl} className="beloved-primary">Let’s get acquainted <ArrowUpRight size={18} aria-hidden="true" /></a>
            )}
          </section>
        )}

        {!user && (!config?.microsoft || config.dev_login) && (
          <section className="beloved-signin beloved-bound" id="sign-in" aria-labelledby="sign-in-title">
            <div>
              <h2 id="sign-in-title">Come on <em>in.</em></h2>
              <p>{config?.dev_login ? "Use a test account to preview the onboarding flow." : "Use your Scribbld work account to find your people."}</p>
            </div>
            <div className="beloved-auth">
              {!config?.dev_login && <p>Talk to your Scribbld admin if you need help getting in.</p>}
              {config?.dev_login && (
                <form className="beloved-dev-form" onSubmit={devLogin} data-testid="dev-login-form">
                  <p>Preview sign-in · Testing only</p>
                  <label>Work email
                    <input data-testid="dev-login-email" type="email" required autoComplete="email" value={email}
                      placeholder={`you@${config.domain}`} onChange={(event) => setEmail(event.target.value)} />
                  </label>
                  <label>Name (optional)
                    <input data-testid="dev-login-name" autoComplete="name" value={name}
                      onChange={(event) => setName(event.target.value)} />
                  </label>
                  <button className="beloved-primary" type="submit" disabled={busy} data-testid="dev-login-submit">
                    {busy ? "Signing in…" : "Continue"} <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="beloved-footer">
        <div className="beloved-bound"><span>Made for <strong>Scribbld</strong> humans, by Scribbld humans.</span><a href="#top">Back to top <ArrowUp size={14} aria-hidden="true" /></a></div>
      </footer>
    </div>
  );
}
