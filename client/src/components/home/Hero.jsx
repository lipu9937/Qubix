import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useSite } from "../../context/SiteContext";
import { ArrowRight, Sparkles, Star, TrendingUp, CheckCircle2, Rocket } from "lucide-react";

const swatches = ["#525AFF", "#8B5CF6", "#FF5E7D", "#0A0D1F"];
const container = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } };

export default function Hero() {
  const site = useSite();
  const points = site.heroPoints.split("\n").map((t) => t.trim()).filter(Boolean);
  return (
    <section className="relative bg-soft overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 bg-grid opacity-80" />
      <div aria-hidden="true" className="absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-brand/30 blur-3xl animate-blob" />
      <div aria-hidden="true" className="absolute top-20 -right-24 w-[26rem] h-[26rem] rounded-full bg-violet/30 blur-3xl animate-blob [animation-delay:-5s]" />
      <div aria-hidden="true" className="absolute -bottom-32 left-1/3 w-[24rem] h-[24rem] rounded-full bg-pop/25 blur-3xl animate-blob [animation-delay:-10s]" />

      <div className="wrap relative py-14 sm:py-20 lg:py-28 grid lg:grid-cols-2 gap-14 items-center">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.p variants={item} className="inline-flex items-center gap-2 border border-brand/20 bg-surface/80 backdrop-blur rounded-full pl-2 pr-4 py-1.5 text-sm mb-6 shadow-soft">
            <span className="relative flex w-6 h-6 items-center justify-center rounded-full bg-gradient-to-br from-brand to-pop text-white">
              <Sparkles size={13} />
            </span>
            {site.heroBadge}
          </motion.p>
          <motion.h1 variants={item} className="text-[2.4rem] leading-[1.08] sm:text-6xl lg:text-7xl font-extrabold">
            {site.heroTitleStart} <span className="text-gradient">{site.heroTitleHighlight}</span> {site.heroTitleEnd}
          </motion.h1>
          <motion.p variants={item} className="mt-6 text-base sm:text-xl text-slate-600 max-w-xl">
            {site.heroSubtitle}
          </motion.p>
          <motion.div variants={item} className="mt-9 flex flex-wrap gap-3 sm:gap-4">
            <Link to="/contact" className="btn-primary group text-lg !px-8 !py-4 shadow-glow">
              {site.heroPrimaryButton} <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/portfolio" className="btn-outline text-lg !px-8 !py-4 bg-surface/60 backdrop-blur">{site.heroSecondaryButton}</Link>
          </motion.div>
          <motion.ul variants={item} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
            {points.map((t) => (
              <li key={t} className="flex items-center gap-1.5"><CheckCircle2 size={16} className="text-emerald-500" /> {t}</li>
            ))}
          </motion.ul>
          <motion.div variants={item} className="mt-9 flex items-center gap-4">
            <div className="flex -space-x-2.5">
              {["#525AFF", "#8B5CF6", "#FF5E7D", "#10B981"].map((c, i) => (
                <span key={c} className="w-10 h-10 rounded-full border-2 border-page text-white text-xs font-bold flex items-center justify-center" style={{ background: c }}>{"QIVA"[i]}</span>
              ))}
            </div>
            <div>
              <div className="flex gap-0.5 text-amber-400">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} fill="currentColor" />)}</div>
              <p className="text-sm text-slate-500">{site.heroRatingText}</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, delay: 0.25 }}
          className="relative h-80 sm:h-[26rem] lg:h-[30rem] max-w-xl w-full mx-auto lg:max-w-none" aria-hidden="true">
          <div className="absolute inset-0 right-8 sm:right-10 bottom-12 bg-surface rounded-3xl border border-slate-200 shadow-glow overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-slate-100 bg-soft/60">
              <i className="w-3 h-3 rounded-full bg-pop" /><i className="w-3 h-3 rounded-full bg-amber-300" /><i className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="ml-3 flex-1 h-5 rounded-full bg-slate-100 text-[10px] text-slate-400 flex items-center px-3">{site.siteDomain}</span>
            </div>
            <div className="p-4 sm:p-5 space-y-3">
              <div className="h-24 sm:h-32 rounded-xl bg-gradient-to-r from-brand via-violet to-pop bg-[length:200%_100%] animate-shimmer p-4 flex flex-col justify-end">
                <div className="h-3 w-1/2 rounded bg-white/80" /><div className="h-2 w-1/3 rounded bg-white/50 mt-2" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((k) => <div key={k} className="h-16 sm:h-20 rounded-xl bg-soft border border-slate-100 p-2"><div className="w-6 h-6 rounded-lg bg-brand/20" /><div className="h-2 w-3/4 rounded bg-slate-200 mt-2" /></div>)}
              </div>
              <div className="h-3 w-2/3 rounded bg-slate-200" /><div className="h-3 w-1/2 rounded bg-slate-200" />
            </div>
          </div>

          <div className="absolute bottom-0 right-0 animate-float-slow">
            <div className="bg-night text-night-fg rounded-xl shadow-2xl border border-white/10 p-3 sm:p-4 font-mono text-[11px] sm:text-xs leading-6">
              <p><span className="text-pop">const</span> site = <span className="text-sky-300">build</span>({"{"}</p>
              <p className="pl-4">design: <span className="text-emerald-300">"done"</span>,</p>
              <p className="pl-4">launch: <span className="text-emerald-300">"on time"</span></p>
              <p>{"}"})</p>
            </div>
          </div>
          <div className="absolute top-14 -left-1 lg:-left-8 animate-float">
            <div className="glass rounded-xl shadow-soft p-2.5 sm:p-3 flex gap-2">
              {swatches.map((c) => <span key={c} className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-white/40" style={{ background: c }} />)}
            </div>
          </div>
          <div className="absolute -top-2 right-2 sm:right-6 animate-float-slow [animation-delay:-3s]">
            <div className="glass rounded-2xl shadow-soft px-4 py-3 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center"><TrendingUp size={20} /></span>
              <div><p className="font-heading font-bold text-ink leading-none">{site.heroStatValue}</p><p className="text-xs text-slate-500 mt-1">{site.heroStatLabel}</p></div>
            </div>
          </div>
          <div className="absolute bottom-16 -left-2 lg:-left-10 animate-float [animation-delay:-2s]">
            <div className="glass rounded-2xl shadow-soft px-4 py-3 flex items-center gap-3">
              <span className="relative w-10 h-10 rounded-xl bg-pop/15 text-pop flex items-center justify-center">
                <Rocket size={20} />
                <span className="absolute inset-0 rounded-xl border border-pop animate-pulse-ring" />
              </span>
              <div><p className="font-heading font-bold text-ink leading-none text-sm">{site.heroLaunchTitle}</p><p className="text-xs text-slate-500 mt-1">{site.heroLaunchLabel}</p></div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
