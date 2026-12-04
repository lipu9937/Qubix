import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Seo from "./Seo";

export default function PageHeader({ title, subtitle, crumb, description }) {
  return (
    <section className="relative overflow-hidden bg-night text-white py-16 md:py-24">
      <Seo title={title} description={description || subtitle} />
      <div aria-hidden="true" className="absolute inset-0 bg-grid-dark" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-16 w-96 h-96 rounded-full bg-brand/40 blur-3xl animate-blob" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-10 w-80 h-80 rounded-full bg-pop/30 blur-3xl animate-blob [animation-delay:-6s]" />
      <div aria-hidden="true" className="pointer-events-none absolute top-10 left-1/2 w-72 h-72 rounded-full bg-violet/25 blur-3xl animate-blob [animation-delay:-3s]" />
      <div className="wrap relative">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="inline-flex items-center gap-1.5 text-sm text-night-fg mb-5 rounded-full border border-white/15 bg-white/5 backdrop-blur px-4 py-1.5">
            <Link to="/" className="hover:text-white transition">Home</Link>
            <ChevronRight size={14} className="opacity-60" />
            <span className="text-white">{crumb || title}</span>
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold !text-white">{title}</h1>
          {subtitle && <p className="mt-5 text-base md:text-xl text-night-fg max-w-2xl">{subtitle}</p>}
        </motion.div>
      </div>
    </section>
  );
}
