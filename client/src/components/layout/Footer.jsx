import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Mail } from "lucide-react";
import api, { errMsg } from "../../services/api";
import SocialLinks from "../ui/SocialLinks";
import { gaId } from "../../lib/integrations";
import { useSite } from "../../context/SiteContext";

const quick = [["About", "/about"], ["Portfolio", "/portfolio"], ["Team", "/team"], ["Blog", "/insights"], ["Testimonials", "/testimonials"], ["Contact", "/contact"], ["Request a quote", "/quote"], ["Book a meeting", "/book"]];
const svc = ["Web Development", "Mobile Apps", "UI/UX Design", "Brand Identity"];

export default function Footer() {
  const site = useSite();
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
          <p className="text-2xl font-heading font-extrabold text-white mb-3 flex items-center gap-2"><span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand via-violet to-pop text-white flex items-center justify-center text-lg">Q</span>ubix<span className="text-gradient">.</span></p>
          <p className="text-sm">{site.footerAbout}</p>
          <div className="mt-5"><SocialLinks variant="icons" /></div>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Quick links</h4>
          <ul className="space-y-2 text-sm">
            {quick.map(([l, p]) => <li key={p}><Link to={p} className="hover:text-white transition">{l}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Services</h4>
          <ul className="space-y-2 text-sm">
            {svc.map((s) => <li key={s}><Link to="/services" className="hover:text-white transition">{s}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Get in touch</h4>
          <ul className="space-y-2 text-sm mb-5">
            <li className="flex gap-2"><Mail size={16} className="mt-0.5 shrink-0" /> {site.contactEmail}</li>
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
        <p>© {new Date().getFullYear()} Qubix. All rights reserved.</p>
        <p className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1">
          <Link to="/privacy" className="hover:text-white">Privacy policy</Link>
          <Link to="/terms" className="hover:text-white">Terms of service</Link>
          {gaId(site) && <button type="button" onClick={() => window.dispatchEvent(new Event("qubix:cookie-settings"))} className="hover:text-white">Cookie settings</button>}
        </p>
      </div>
    </footer>
  );
}
