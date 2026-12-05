import PageHeader from "../components/ui/PageHeader";
import SectionTitle from "../components/ui/SectionTitle";
import Reveal from "../components/ui/Reveal";
import { CtaBanner } from "../components/home/Sections";
import useCards from "../hooks/useCards";
import { useSite } from "../context/SiteContext";

export default function About() {
  const site = useSite();
  const cards = useCards("/about-cards");
  const story = cards.filter((c) => c.section === "story");
  const values = cards.filter((c) => c.section !== "story");
  return (
    <>
      <PageHeader title={site.aboutTitle} subtitle={site.aboutSubtitle} />
      <section className="section">
        <div className="wrap grid lg:grid-cols-2 gap-12">
          <Reveal direction="right">
            <span className="eyebrow">{site.aboutEyebrow}</span>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">{site.aboutWhoTitle}</h2>
            <p className="text-slate-600 mb-4 whitespace-pre-line">{site.aboutWhoText1}</p>
            <p className="text-slate-600 whitespace-pre-line">{site.aboutWhoText2}</p>
          </Reveal>
          <div className="grid gap-6">
            {story.map((c, i) => <Reveal key={c._id} direction="left" delay={i * 0.1}><div className="card p-6"><h3 className="font-semibold text-lg mb-2">{c.title}</h3><p className="text-slate-600">{c.description}</p></div></Reveal>)}
          </div>
        </div>
      </section>
      <section className="section bg-soft">
        <div className="wrap">
          <SectionTitle eyebrow="Values" title={site.aboutValuesTitle} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((c, i) => <Reveal key={c._id} delay={i * 0.08} className="h-full"><div className="card p-6 h-full"><h3 className="font-semibold mb-2">{c.title}</h3><p className="text-sm text-slate-600">{c.description}</p></div></Reveal>)}
          </div>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
