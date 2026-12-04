import Reveal from "./Reveal";

export default function SectionTitle({ title, subtitle, eyebrow, center = true }) {
  return (
    <Reveal className={`mb-10 md:mb-14 ${center ? "text-center mx-auto" : ""} max-w-2xl`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">{title}</h2>
      <div className={`mt-5 h-1.5 w-16 rounded-full bg-gradient-to-r from-brand via-violet to-pop ${center ? "mx-auto" : ""}`} />
      {subtitle && <p className="mt-5 text-slate-500 text-base md:text-lg">{subtitle}</p>}
    </Reveal>
  );
}
