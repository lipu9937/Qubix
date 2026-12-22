import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Loader from "../components/ui/Loader";
import { useSite } from "../context/SiteContext";
import { calendlyLink, track } from "../lib/integrations";

export default function Book() {
  const site = useSite();
  const url = calendlyLink(site);

  // Calendly tells the page when a meeting is confirmed; record it in Analytics
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin === "https://calendly.com" && e.data?.event === "calendly.event_scheduled") track("meeting_booked");
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  let src = "";
  if (url) {
    const u = new URL(url);
    u.searchParams.set("embed_domain", window.location.host);
    u.searchParams.set("embed_type", "Inline");
    src = u.toString();
  }

  return (
    <>
      <PageHeader title="Book a meeting" crumb="Book" subtitle="Pick a time for a short call about your project." />
      <section className="section bg-soft">
        <div className="wrap max-w-4xl">
          {!site.loaded ? <Loader /> : src ? (
            <>
              <iframe src={src} title="Choose a meeting time (Calendly)" className="w-full h-[760px] rounded-2xl border border-slate-200 bg-white" />
              <p className="text-center text-sm text-slate-500 mt-4">Calendar not loading? <a href={url} target="_blank" rel="noopener noreferrer" className="text-brand underline inline-flex items-center gap-1">Open it in Calendly <ExternalLink size={13} /></a></p>
            </>
          ) : (
            <div className="bg-surface rounded-3xl border border-slate-200 shadow-soft p-10 text-center">
              <h2 className="text-2xl font-bold mb-2">Online booking isn't available yet</h2>
              <p className="text-slate-600 mb-6">Send us a message with a few times that suit you, and we'll confirm one.</p>
              <Link to="/contact" className="btn-primary">Contact us</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
