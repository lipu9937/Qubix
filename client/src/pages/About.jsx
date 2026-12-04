import PageHeader from "../components/ui/PageHeader";
import SectionTitle from "../components/ui/SectionTitle";
import Reveal from "../components/ui/Reveal";
import { CtaBanner } from "../components/home/Sections";
import useCards from "../hooks/useCards";

export default function About() {
  const cards = useCards("/about-cards");
  const story = cards.filter((c) => c.section === "story");
  const values = cards.filter((c) => c.section !== "story");
  return (
    <>
      <PageHeader title="About us" subtitle="A small team of freelancers who work like one studio." />
      <section className="section">
        <div className="wrap grid lg:grid-cols-2 gap-12">
          <Reveal direction="right">
            <span className="eyebrow">Our story</span>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Who we are</h2>
            <p className="text-slate-600 mb-4">We are independent designers and developers who joined forces so clients get everything in one place: strategy, design, development and support.</p>
            <p className="text-slate-600">Edit this page to tell your own story: how the team met, what you care about and the kind of clients you enjoy working with.</p>
          </Reveal>
          <div className="grid gap-6">
            {story.map((c, i) => <Reveal key={c._id} direction="left" delay={i * 0.1}><div className="card p-6"><h3 className="font-semibold text-lg mb-2">{c.title}</h3><p className="text-slate-600">{c.description}</p></div></Reveal>)}
          </div>
        </div>
      </section>
      <section className="section bg-soft">
        <div className="wrap">
          <SectionTitle eyebrow="Values" title="What you can expect" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((c, i) => <Reveal key={c._id} delay={i * 0.08} className="h-full"><div className="card p-6 h-full"><h3 className="font-semibold mb-2">{c.title}</h3><p className="text-sm text-slate-600">{c.description}</p></div></Reveal>)}
          </div>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
