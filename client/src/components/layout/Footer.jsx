import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import SocialLinks from "../ui/SocialLinks";
import { useSite } from "../../context/SiteContext";
import useCards from "../../hooks/useCards";
import Brand from "../ui/Brand";
import { getIcon, safeUrl } from "../ui/iconMap";

export default function Footer() {
  const site = useSite();
  const links = useCards("/footer-links");
  const quick = links.filter((l) => l.group === "quick");
  const svc = links.filter((l) => l.group === "services");
  const contacts = useCards("/contact-info");
  const [email, setEmail] = useState("");

  const subscribe = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/subscribe", { email });
      toast.success(data.message);
      setEmail("");
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <footer className="relative overflow-hidden bg-night text-night-fg">
      <div aria-hidden="true" className="h-1 bg-gradient-to-r from-brand via-violet to-pop" />
      <div aria-hidden="true" className="absolute inset-0 bg-grid-dark opacity-60" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-20 w-96 h-96 rounded-full bg-brand/25 blur-3xl" />
      <div className="wrap relative py-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-2xl font-heading font-extrabold text-white mb-3 flex items-center gap-2"><Brand /></p>
          <p className="text-sm">{site.footerAbout}</p>
          <div className="mt-5"><SocialLinks variant="icons" /></div>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">{site.footerQuickTitle}</h4>
          <ul className="space-y-2 text-sm">
            {quick.map((l) => <li key={l._id}><FooterLink l={l} /></li>)}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">{site.footerServicesTitle}</h4>
          <ul className="space-y-2 text-sm">
            {svc.map((l) => <li key={l._id}><FooterLink l={l} /></li>)}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">{site.footerContactTitle}</h4>
          <ul className="space-y-2 text-sm mb-5">
            {contacts.map((c) => {
              const I = getIcon(c.icon);
              const href = safeUrl(c.link);
              const inner = <><I size={16} className="mt-0.5 shrink-0" /> {c.value}</>;
              return <li key={c._id} className="flex gap-2">{href ? <a href={href} className="flex gap-2 hover:text-white transition">{inner}</a> : inner}</li>;
            })}
          </ul>
          <form onSubmit={subscribe} className="flex gap-2">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email" aria-label="Email for newsletter"
              className="flex-1 min-w-0 rounded-lg px-3 py-2 text-sm bg-white/10 text-white placeholder:text-night-fg/70 border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand" />
            <button className="bg-gradient-to-r from-brand to-violet hover:shadow-glow transition text-white rounded-lg px-4 text-sm font-semibold">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="relative border-t border-white/10 py-5 text-center text-xs">
        {site.footerCopyright.replace("{year}", new Date().getFullYear()).replace("{brand}", site.brandName)}
      </div>
    </footer>
  );
}

// Internal paths use the router (no page reload); full URLs open normally
function FooterLink({ l }) {
  const href = safeUrl(l.url);
  if (!href) return <span>{l.label}</span>;
  return href.startsWith("/")
    ? <Link to={href} className="hover:text-white transition">{l.label}</Link>
    : <a href={href} className="hover:text-white transition">{l.label}</a>;
}
