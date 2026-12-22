import { useEffect, useState } from "react";

const SHOW_MS = 2600; // how long the intro stays before fading (change to make it longer or shorter)
const FADE_MS = 500;

// Company name animation shown when the website is opened. It does not replay while moving
// between pages, is skipped on the admin area, and a click or key press closes it early.
export default function Intro() {
  const [phase, setPhase] = useState(() => (window.location.pathname.startsWith("/admin") ? "done" : "show"));

  useEffect(() => {
    if (phase === "done") return undefined;
    if (phase === "hide") {
      const t = setTimeout(() => setPhase("done"), FADE_MS);
      return () => clearTimeout(t);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setPhase("hide"), reduced ? 900 : SHOW_MS);
    const skip = () => setPhase("hide");
    window.addEventListener("keydown", skip);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", skip);
      document.body.style.overflow = "";
    };
  }, [phase]);

  if (phase === "done") return null;
  return (
    <div onClick={() => setPhase("hide")} className={`intro ${phase === "hide" ? "intro-hide" : ""}`} role="img" aria-label="Qubix">
      <div className="intro-name" aria-hidden="true">
        <span className="intro-mark">Q</span>
        {[..."ubix"].map((letter, i) => <span key={letter} className="intro-letter" style={{ animationDelay: `${0.55 + i * 0.12}s` }}>{letter}</span>)}
        <span className="intro-dot">.</span>
      </div>
      <span className="intro-line" aria-hidden="true" />
      <p className="intro-tag" aria-hidden="true">Websites · Apps · Brands</p>
    </div>
  );
}
