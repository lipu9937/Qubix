import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Save, RotateCcw } from "lucide-react";
import Loader from "../../components/ui/Loader";
import api, { errMsg } from "../../services/api";
import { siteDefaults } from "../../context/SiteContext";

// Every group is a block of website text the admin can change. Blank = use the default text.
const groups = [
  ["Integrations", [
    ["whatsappNumber", "WhatsApp number with country code (e.g. 919876543210)"], ["whatsappMessage", "WhatsApp pre-filled message"],
    ["calendlyUrl", "Calendly link (https://calendly.com/your-name/30min)"], ["chatbotGreeting", "Chatbot greeting"],
    ["gaId", "Google Analytics Measurement ID (G-XXXXXXXXXX)"], ["searchConsoleCode", "Search Console verification code or meta tag"],
  ]],
  ["Home page hero", [
    ["heroBadge", "Small badge above the headline"], ["heroTitleStart", "Headline: first words"], ["heroTitleHighlight", "Headline: highlighted words"], ["heroTitleEnd", "Headline: last words"],
    ["heroSubtitle", "Sub-headline", "area"], ["heroPrimaryButton", "Main button text"], ["heroSecondaryButton", "Second button text"],
    ["heroPoints", "Trust points (one per line)", "area"], ["heroRatingText", "Text next to the stars"],
    ["heroStatValue", "Floating card 1: big number"], ["heroStatLabel", "Floating card 1: label"], ["heroLaunchTitle", "Floating card 2: title"], ["heroLaunchLabel", "Floating card 2: label"],
  ]],
  ["Section headings", [
    ["processTitle", "Process: title"], ["processSubtitle", "Process: subtitle"], ["whyTitle", "Why-us: title"],
    ["packagesTitle", "Packages: title"], ["packagesSubtitle", "Packages: subtitle"], ["faqTitle", "FAQ: title"],
  ]],
  ["Call-to-action banner", [["ctaTitle", "Title"], ["ctaSubtitle", "Subtitle"], ["ctaButton", "Button text"]]],
  ["Contact and footer", [["contactEmail", "Email address"], ["contactReply", "Reply-time text"], ["footerAbout", "Footer description", "area"]]],
];

export default function SiteText() {
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/site").then((r) => setForm({ ...siteDefaults, ...r.data })).catch((e) => { toast.error(errMsg(e)); setForm({ ...siteDefaults }); });
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await api.put("/site", form); toast.success("Saved. Reload the website to see the changes."); }
    catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  if (!form) return <Loader />;
  return (
    <form onSubmit={save} className="max-w-4xl space-y-6">
      <p className="text-slate-500 text-sm">Connect WhatsApp, Calendly and Google, and change the text on the home page, banners, contact details and footer. Clear a box and save to go back to the default text.</p>
      {groups.map(([title, fields]) => (
        <section key={title} className="bg-surface rounded-2xl border border-slate-200 shadow-soft p-6">
          <h2 className="font-bold text-lg mb-4">{title}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {fields.map(([key, label, kind]) => (
              <div key={key} className={kind === "area" ? "sm:col-span-2" : ""}>
                <label htmlFor={key} className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
                {kind === "area"
                  ? <textarea id={key} rows="3" className="field" value={form[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                  : <input id={key} className="field" value={form[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="flex gap-3 sticky bottom-4">
        <button disabled={busy} className="btn-primary shadow-glow disabled:opacity-60"><Save size={16} /> {busy ? "Saving..." : "Save all text"}</button>
        <button type="button" onClick={() => setForm({ ...siteDefaults })} className="btn-outline bg-surface"><RotateCcw size={16} /> Reset to defaults</button>
      </div>
    </form>
  );
}
