import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSite } from "../../context/SiteContext";
import { gaId, track } from "../../lib/integrations";

const KEY = "qubix-consent";
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

function load(id) {
  window[`ga-disable-${id}`] = false;
  if (document.getElementById("ga-script")) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id, { send_page_view: false }); // page views are sent on route changes
  const s = document.createElement("script");
  s.id = "ga-script";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(s);
}

// Google Analytics 4, loaded only after the visitor agrees. Also shows the cookie banner.
export default function Analytics() {
  const id = gaId(useSite());
  const { pathname } = useLocation();
  const [choice, setChoice] = useState(read);
  const banner = useRef(null);
  const visible = Boolean(id) && !choice;

  // Lift the floating buttons above the banner so it never covers them
  useEffect(() => {
    const el = banner.current;
    const root = document.documentElement.style;
    if (!visible || !el) return undefined;
    const observer = new ResizeObserver(() => root.setProperty("--fab-offset", `${el.offsetHeight}px`));
    observer.observe(el);
    return () => { observer.disconnect(); root.removeProperty("--fab-offset"); };
  }, [visible]);

  useEffect(() => {
    const reopen = () => setChoice(null);
    window.addEventListener("qubix:cookie-settings", reopen);
    return () => window.removeEventListener("qubix:cookie-settings", reopen);
  }, []);

  useEffect(() => {
    if (id && choice === "yes") load(id);
  }, [id, choice]);

  useEffect(() => {
    if (!id || choice !== "yes") return undefined;
    // short delay so the new page title is already in place
    const t = setTimeout(() => track("page_view", { page_path: pathname, page_title: document.title, page_location: window.location.href }), 300);
    return () => clearTimeout(t);
  }, [id, choice, pathname]);

  const decide = (value) => {
    try { localStorage.setItem(KEY, value); } catch { /* ignore */ }
    if (value === "no" && id) {
      window[`ga-disable-${id}`] = true;
      document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => n.startsWith("_ga")).forEach((n) => {
        const host = window.location.hostname.split(".").slice(-2).join(".");
        document.cookie = `${n}=; Max-Age=0; path=/`;
        document.cookie = `${n}=; Max-Age=0; path=/; domain=.${host}`;
      });
    }
    setChoice(value);
  };

  if (!visible) return null;
  return (
    <div ref={banner} role="region" aria-label="Cookie choice" className="fixed bottom-0 inset-x-0 z-[70] bg-surface border-t border-slate-200 shadow-soft">
      <div className="wrap py-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <p className="text-sm text-slate-600 flex-1">We use Google Analytics cookies to see which pages are useful. They are set only if you accept. <Link to="/privacy" className="text-brand underline">Privacy policy</Link></p>
        <div className="flex gap-3">
          <button onClick={() => decide("no")} className="btn-outline !py-2 text-sm">Decline</button>
          <button onClick={() => decide("yes")} className="btn-primary !py-2 text-sm">Accept</button>
        </div>
      </div>
    </div>
  );
}
