import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Save, RotateCcw } from "lucide-react";
import Loader from "../../components/ui/Loader";
import api, { errMsg } from "../../services/api";
import { siteDefaults } from "../../context/SiteContext";

// Every group is a block of website text the admin can change. Blank = use the default text.
const groups = [
  ["Brand and website", [
    ["brandName", "Brand name (shown in the logo, titles and footer)"], ["siteDomain", "Website address (shown in the hero mockup)"], ["seoTagline", "Browser-tab tagline"],
  ]],
  ["Home page hero", [
    ["heroBadge", "Small badge above the headline"], ["heroTitleStart", "Headline: first words"], ["heroTitleHighlight", "Headline: highlighted words"], ["heroTitleEnd", "Headline: last words"],
    ["heroSubtitle", "Sub-headline", "area"], ["heroPrimaryButton", "Main button text"], ["heroSecondaryButton", "Second button text"],
    ["heroPoints", "Trust points (one per line)", "area"], ["heroRatingText", "Text next to the stars"],
    ["heroStatValue", "Floating card 1: big number"], ["heroStatLabel", "Floating card 1: label"], ["heroLaunchTitle", "Floating card 2: title"], ["heroLaunchLabel", "Floating card 2: label"],
  ]],
  ["Home page section headings", [
    ["processTitle", "Process: title"], ["processSubtitle", "Process: subtitle"], ["whyTitle", "Why-us: title"],
    ["packagesTitle", "Packages: title"], ["packagesSubtitle", "Packages: subtitle"], ["faqTitle", "FAQ: title"],
  ]],
  ["Call-to-action banner", [["ctaTitle", "Title"], ["ctaSubtitle", "Subtitle"], ["ctaButton", "Button text"]]],
  ["About page", [
    ["aboutTitle", "Page title"], ["aboutSubtitle", "Page subtitle"], ["aboutEyebrow", "Small label"], ["aboutWhoTitle", "Heading"],
    ["aboutWhoText1", "Paragraph 1", "area"], ["aboutWhoText2", "Paragraph 2", "area"], ["aboutValuesTitle", "Values row heading"],
  ]],
  ["Other page headers", [
    ["servicesTitle", "Services: title"], ["servicesSubtitle", "Services: subtitle"], ["portfolioTitle", "Portfolio: title"], ["portfolioSubtitle", "Portfolio: subtitle"],
    ["teamTitle", "Team: title"], ["teamSubtitle", "Team: subtitle"], ["blogTitle", "Blog: title"], ["blogSubtitle", "Blog: subtitle"],
  ]],
  ["Contact page", [
    ["contactTitle", "Page title"], ["contactCrumb", "Breadcrumb label"], ["contactSubtitle", "Page subtitle", "area"],
    ["contactNamePlaceholder", "Name box hint"], ["contactMessagePlaceholder", "Message box hint"], ["contactButton", "Send button text"],
    ["contactSuccess", "Message shown after a request is sent", "area"], ["contactAutoReply", "Text of the confirmation email sent to the customer", "area"],
    ["socialsTitle", "Social links heading"], ["socialsSubtitle", "Social links text"], ["nextTitle", "What-happens-next heading"],
    ["contactMapUrl", "Map (optional)", "area", "Paste the Google Maps embed code (Share > Embed a map) or its link. Leave empty for no map."],
  ]],
  ["Footer", [
    ["footerAbout", "Description", "area"], ["footerQuickTitle", "Quick links heading"], ["footerServicesTitle", "Services heading"], ["footerContactTitle", "Contact heading"],
    ["footerCopyright", "Copyright line", "", "Use {year} and {brand} to insert the year and your brand name."],
  ]],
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
    try { await api.put("/site", form); toast.success("Saved. The website now shows your text."); }
    catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  if (!form) return <Loader />;
  return (
    <form onSubmit={save} className="max-w-4xl space-y-6">
      <p className="text-slate-500 text-sm">Change the text on the home page, banners, contact details and footer. Clear a box and save to go back to the default text.</p>
      {groups.map(([title, fields]) => (
        <section key={title} className="bg-surface rounded-2xl border border-slate-200 shadow-soft p-6">
          <h2 className="font-bold text-lg mb-4">{title}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {fields.map(([key, label, kind, hint]) => (
              <div key={key} className={kind === "area" ? "sm:col-span-2" : ""}>
                <label htmlFor={key} className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
                {kind === "area"
                  ? <textarea id={key} rows="3" className="field" value={form[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                  : <input id={key} className="field" value={form[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
                {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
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
