import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Star, ChevronLeft, ChevronRight, Quote, Plus, Check, ArrowRight } from "lucide-react";
import useFetch from "../../hooks/useFetch";
import Loader from "../ui/Loader";
import SectionTitle from "../ui/SectionTitle";
import Reveal from "../ui/Reveal";
import Counter from "../ui/Counter";
import useCards from "../../hooks/useCards";
import { useSite } from "../../context/SiteContext";
import { getIcon } from "../ui/iconMap";
import { ServiceCard, ProjectCard, PostCard } from "../ui/Cards";

export function ToolsStrip() {
  const names = useCards("/tools").map((t) => t.name);
  if (!names.length) return null;
  // Repeat short lists so the strip is always wide enough, then render twice so the loop has no gap
  const tools = Array.from({ length: Math.ceil(8 / names.length) }, () => names).flat();
  return (
    <section className="border-y border-slate-200 py-6 bg-surface overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]" aria-label="Technologies we use">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {[...tools, ...tools].map((t, i) => (
          <span key={i} aria-hidden={i >= tools.length} className="mx-6 sm:mx-10 flex items-center gap-3 text-slate-500 font-heading font-semibold text-sm whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-brand to-pop" /> {t}
          </span>
        ))}
      </div>
    </section>
  );
}

export function ServicesOverview() {
  const { data, loading, error } = useFetch("/services");
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle eyebrow="Services" title="What we make" subtitle="Development and design under one roof." />
        {error && (
          <p className="text-center text-sm text-red-600 mb-6" role="alert">
            {error} Make sure the server and MongoDB are running, then run <code>npm run seed</code>.
          </p>
        )}
        {loading ? <Loader /> : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(data || []).slice(0, 6).map((s, i) => <ServiceCard index={i} key={s._id} service={s} />)}
          </div>
        )}
      </div>
    </section>
  );
}

export function FeaturedProjects() {
  const { data, loading } = useFetch("/projects");
  if (!loading && !data?.length) return null;
  return (
    <section className="section bg-soft">
      <div className="wrap">
        <SectionTitle eyebrow="Portfolio" title="Recent work" subtitle="A few projects we are proud of." />
        {loading ? <Loader /> : <div className="grid gap-6 md:grid-cols-3">{data.slice(0, 3).map((p, i) => <ProjectCard index={i} key={p._id} item={p} />)}</div>}
        <div className="text-center mt-10"><Link to="/portfolio" className="btn-outline">View all projects</Link></div>
      </div>
    </section>
  );
}

export function Process() {
  const steps = useCards("/steps");
  const site = useSite();
  if (!steps.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle eyebrow="Process" title={site.processTitle} subtitle={site.processSubtitle} />
        <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div aria-hidden="true" className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-brand via-violet to-pop opacity-30" />
          {steps.map((st, i) => (
            <Reveal as="li" key={st._id} delay={i * 0.1} className="h-full">
              <div className="card p-6 h-full text-center">
                <span className="w-12 h-12 text-lg rounded-2xl mx-auto bg-gradient-to-br from-brand to-violet text-white font-bold flex items-center justify-center mb-5 shadow-glow relative">{i + 1}</span>
                <h3 className="font-semibold text-lg mb-2">{st.title}</h3>
                <p className="text-slate-600 text-sm">{st.description}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function WhyTeam() {
  const items = useCards("/features");
  const site = useSite();
  if (!items.length) return null;
  return (
    <section className="section relative overflow-hidden bg-night text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 right-0 w-80 h-80 rounded-full bg-brand/30 blur-3xl animate-blob" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-0 w-80 h-80 rounded-full bg-pop/20 blur-3xl animate-blob [animation-delay:-8s]" />
      <div className="wrap relative">
        <Reveal><h2 className="text-3xl md:text-4xl font-bold !text-white mb-10 md:mb-12 max-w-xl">{site.whyTitle}</h2></Reveal>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => {
            const I = getIcon(it.icon);
            return (
            <Reveal key={it._id} delay={i * 0.1}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-6 transition duration-300 hover:bg-white/10 hover:-translate-y-1">
                <span className="inline-flex w-12 h-12 rounded-xl bg-white/10 items-center justify-center mb-4"><I className="text-pop" size={24} /></span>
                <h3 className="font-semibold text-lg mb-2 !text-white">{it.title}</h3>
                <p className="text-night-fg text-sm">{it.description}</p>
              </div>
            </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function TeamPreview() {
  const { data, loading } = useFetch("/team");
  if (!loading && !data?.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle eyebrow="People" title="Meet the team" />
        {loading ? <Loader /> : (
          <div className="grid gap-6 grid-cols-2 lg:grid-cols-4">
            {data.slice(0, 4).map((m, i) => (
              <Reveal key={m._id} delay={i * 0.08}>
              <div className="text-center group">
                {m.photo ? <img src={m.photo} alt={m.name} loading="lazy" className="w-28 h-28 rounded-2xl object-cover mx-auto mb-3 transition duration-300 group-hover:scale-105 group-hover:rotate-2" />
                  : <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-brand to-violet text-white text-3xl font-heading font-bold flex items-center justify-center mx-auto mb-3 transition duration-300 group-hover:scale-105 group-hover:rotate-2">{m.name[0]}</div>}
                <p className="font-semibold">{m.name}</p>
                <p className="text-sm text-slate-500">{m.role}</p>
              </div>
              </Reveal>
            ))}
          </div>
        )}
        <div className="text-center mt-10"><Link to="/team" className="btn-outline">About the team</Link></div>
      </div>
    </section>
  );
}

export function Testimonials() {
  const { data } = useFetch("/testimonials");
  const [i, setI] = useState(0);
  if (!data?.length) return null;
  const t = data[i % data.length];
  return (
    <section className="section bg-soft">
      <div className="wrap max-w-3xl text-center">
        <SectionTitle eyebrow="Reviews" title="What clients say" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={i % data.length} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}
            className="relative bg-surface border border-slate-200 rounded-3xl shadow-soft p-8 sm:p-12">
            <Quote aria-hidden="true" size={56} className="absolute -top-6 left-1/2 -translate-x-1/2 text-white bg-gradient-to-br from-brand to-pop rounded-2xl p-3.5 shadow-glow" />
            <div className="h-4" />
            <div className="flex justify-center gap-1 text-pop mb-4" aria-label={`${t.rating} out of 5 stars`}>
              {Array.from({ length: t.rating }).map((_, k) => <Star key={k} size={20} fill="currentColor" />)}
            </div>
            <blockquote className="text-lg sm:text-xl text-ink font-medium">“{t.quote}”</blockquote>
            <p className="mt-5 font-semibold">{t.name}</p>
            <p className="text-sm text-slate-500">{[t.role, t.company].filter(Boolean).join(", ")}</p>
          </motion.div>
        </AnimatePresence>
        {data.length > 1 && (
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => setI(i - 1 + data.length)} className="p-2 rounded-full border border-slate-300 hover:border-brand" aria-label="Previous testimonial"><ChevronLeft size={18} /></button>
            <button onClick={() => setI(i + 1)} className="p-2 rounded-full border border-slate-300 hover:border-brand" aria-label="Next testimonial"><ChevronRight size={18} /></button>
          </div>
        )}
        <div className="mt-8"><Link to="/testimonials" className="btn-outline">All testimonials</Link></div>
      </div>
    </section>
  );
}

export function LatestPosts() {
  const { data, loading } = useFetch("/posts", { limit: 3 });
  if (!loading && !data?.items?.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionTitle eyebrow="Blog" title="From the blog" />
        {loading ? <Loader /> : <div className="grid gap-6 md:grid-cols-3">{data.items.map((p, i) => <PostCard index={i} key={p._id} post={p} />)}</div>}
      </div>
    </section>
  );
}

export function CtaBanner() {
  const site = useSite();
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand via-violet to-pop bg-[length:200%_200%] animate-shimmer text-white py-14 md:py-20 text-center">
      <div aria-hidden="true" className="absolute inset-0 bg-dots opacity-20" />
      <Reveal className="wrap relative">
        <h2 className="text-3xl md:text-5xl font-extrabold !text-white">{site.ctaTitle}</h2>
        <p className="mt-3 text-white/90">{site.ctaSubtitle}</p>
        <Link to="/quote" className="btn bg-white text-night hover:shadow-glow mt-8 !px-8 !py-4 text-lg group">{site.ctaButton} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /></Link>
      </Reveal>
    </section>
  );
}


export function StatsBand() {
  const stats = useCards("/stats-cards");
  if (!stats.length) return null;
  return (
    <section className="relative -mt-px bg-surface" aria-label="Our numbers">
      <div className="wrap py-12 md:py-16 flex flex-wrap justify-center gap-y-8">
        {stats.map((st, i) => (
          <Reveal key={st._id} delay={i * 0.08} className="text-center w-1/2 lg:w-auto lg:flex-1 px-2">
            <p className="font-heading font-extrabold text-4xl sm:text-5xl text-gradient"><Counter to={Number(st.value) || 0} suffix={st.suffix || ""} /></p>
            <p className="mt-2 text-sm sm:text-base text-slate-500">{st.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Packages() {
  const plans = useCards("/packages");
  const site = useSite();
  if (!plans.length) return null;
  return (
    <section className="section bg-soft">
      <div className="wrap">
        <SectionTitle eyebrow="Packages" title={site.packagesTitle} subtitle={site.packagesSubtitle} />
        <div className="flex flex-wrap justify-center gap-6 items-stretch">
          {plans.map((p, i) => (
            <Reveal key={p._id} delay={i * 0.1} className="w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
              <div className={`card h-full p-8 flex flex-col ${p.popular ? "is-active ring-1 ring-brand/30 lg:-translate-y-3 shadow-glow" : ""}`}>
                {p.popular && <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-brand to-pop text-white text-xs font-bold uppercase tracking-wider rounded-full px-4 py-1.5 shadow-glow">Most popular</span>}
                <h3 className="text-xl font-bold">{p.name}</h3>
                <p className="mt-1 text-2xl font-heading font-extrabold text-gradient">{p.price}</p>
                <p className="mt-3 text-sm text-slate-600">{p.description}</p>
                <ul className="mt-6 space-y-3 text-sm text-slate-700 flex-1">
                  {p.features?.map((t) => <li key={t} className="flex gap-2.5"><Check size={18} className="text-emerald-500 shrink-0 mt-0.5" /> {t}</li>)}
                </ul>
                <Link to="/quote" className={`mt-8 ${p.popular ? "btn-primary" : "btn-outline"}`}>{p.buttonText || "Get a quote"}</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  const faqs = useCards("/faqs");
  const site = useSite();
  if (!faqs.length) return null;
  return (
    <section className="section bg-soft">
      <div className="wrap max-w-3xl">
        <SectionTitle eyebrow="FAQ" title={site.faqTitle} />
        <div className="space-y-3">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={f._id} delay={i * 0.05}>
                <div className={`rounded-2xl border bg-surface transition ${isOpen ? "border-brand/50 shadow-soft" : "border-slate-200"}`}>
                  <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left px-5 sm:px-6 py-4 font-semibold text-ink">
                    {f.question}
                    <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition ${isOpen ? "bg-brand text-white rotate-45" : "bg-soft text-brand"}`}><Plus size={16} /></span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                        <p className="px-5 sm:px-6 pb-5 text-slate-600">{f.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
