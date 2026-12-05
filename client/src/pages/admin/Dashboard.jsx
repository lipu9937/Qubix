import ThemeToggle from "../../components/ui/ThemeToggle";
import { useState } from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard, Inbox, FileText, LogOut, FolderKanban, Wrench, Users, Quote, BarChart3, BadgeDollarSign, HelpCircle, ListOrdered, ThumbsUp, Cpu, Info, Type, ExternalLink, Phone, Share2, SlidersHorizontal, Footprints, Link2, KeyRound } from "lucide-react";
import Seo from "../../components/ui/Seo";
import Loader from "../../components/ui/Loader";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import Leads from "./Leads";
import Posts from "./Posts";
import Brand from "../../components/ui/Brand";
import ResourceManager from "./ResourceManager";
import SiteText from "./SiteText";
import Account from "./Account";
import { iconNames, contactIconNames, socialIconNames } from "../../components/ui/iconMap";

function Overview({ go }) {
  const { data, loading } = useFetch("/stats");
  if (loading) return <Loader />;
  const cards = [["Quote requests", data?.totalLeads], ["New this week", data?.newThisWeek], ["Awaiting reply", data?.newLeads], ["Projects", data?.projects], ["Published posts", data?.publishedPosts], ["Subscribers", data?.subscribers]];
  const links = [["stats", "Stats numbers"], ["packages", "Packages"], ["faqs", "FAQ"], ["steps", "Process steps"], ["features", "Why-us cards"], ["tools", "Tech strip"], ["about", "About cards"], ["sitetext", "All website text"], ["contactinfo", "Contact details"], ["socials", "Social links"], ["footerlinks", "Footer links"], ["account", "My account"]];
  return (
    <div className="space-y-10">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([l, v]) => (
          <div key={l} className="bg-surface rounded-2xl border border-slate-200 shadow-soft p-6">
            <p className="text-sm text-slate-500">{l}</p>
            <p className="text-4xl font-heading font-extrabold text-gradient mt-1">{v ?? 0}</p>
          </div>
        ))}
      </div>
      <div>
        <h2 className="font-bold text-lg mb-1">Edit your website</h2>
        <p className="text-sm text-slate-500 mb-4">Every card and text block on the site can be added, edited, hidden or deleted. Jump straight to one:</p>
        <div className="flex flex-wrap gap-3">
          {links.map(([k, l]) => <button key={k} onClick={() => go(k)} className="btn-outline bg-surface !py-2 !px-4 text-sm">{l}</button>)}
          <a href="/" target="_blank" rel="noreferrer" className="btn-primary !py-2 !px-4 text-sm">View website <ExternalLink size={14} /></a>
        </div>
      </div>
    </div>
  );
}

const categories = ["Web", "Mobile", "Design", "Branding"];

const screens = {
  overview: ["Overview", LayoutDashboard, (go) => <Overview go={go} />],
  leads: ["Quote requests", Inbox, () => <Leads />],
  projects: ["Projects", FolderKanban, () => (
    <ResourceManager endpoint="/projects" noun="project" imageOf={(p) => p.image} titleOf={(p) => p.title} subOf={(p) => `${p.category || ""} ${p.featured ? "· featured" : ""}`}
      fields={[
        { name: "title", label: "Project title", required: true }, { name: "client", label: "Client" },
        { name: "category", label: "Category", type: "select", options: categories },
        { name: "description", label: "Description", type: "textarea" }, { name: "result", label: "Result (e.g. Orders up 35%)" },
        { name: "techStack", label: "Tools used", type: "list" }, { name: "liveUrl", label: "Live URL (https://...)" },
        { name: "image", label: "Image URL" }, { name: "featured", label: "Show first on the site", type: "checkbox" },
      ]} />
  )],
  services: ["Services", Wrench, () => (
    <ResourceManager endpoint="/services" noun="service" subOf={(s) => `${s.category || ""}`} titleOf={(s) => s.title}
      fields={[
        { name: "title", label: "Service name", required: true }, { name: "category", label: "Category", type: "select", options: ["Development", "Design"] },
        { name: "icon", label: "Icon", type: "select", options: ["Code", "Smartphone", "Palette", "PenTool", "ShoppingCart", "LifeBuoy"] },
        { name: "shortDescription", label: "One-line summary" }, { name: "description", label: "Full description", type: "textarea" },
        { name: "benefits", label: "Benefits", type: "lines", hint: "One benefit per line" },
        { name: "process", label: "How it works", type: "pairs", keys: ["step", "detail"], hint: "One step per line: Step name | Details" },
        { name: "faqs", label: "Service FAQ", type: "pairs", keys: ["question", "answer"], hint: "One per line: Question | Answer" },
        { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  team: ["Team", Users, () => (
    <ResourceManager endpoint="/team" noun="member" imageOf={(m) => m.photo} titleOf={(m) => m.name} subOf={(m) => m.role}
      fields={[
        { name: "name", label: "Name", required: true }, { name: "role", label: "Role" }, { name: "bio", label: "Short bio", type: "textarea" },
        { name: "skills", label: "Skills", type: "list" }, { name: "photo", label: "Photo URL" },
        { name: "linkedin", label: "LinkedIn URL" }, { name: "portfolio", label: "Portfolio URL" }, { name: "order", label: "Order (1 shows first)", type: "number" },
      ]} />
  )],
  testimonials: ["Testimonials", Quote, () => (
    <ResourceManager endpoint="/testimonials" noun="testimonial" titleOf={(t) => t.name || "Anonymous"} subOf={(t) => t.company}
      fields={[
        { name: "name", label: "Client name" }, { name: "role", label: "Role" }, { name: "company", label: "Company" },
        { name: "quote", label: "Quote", type: "textarea", required: true }, { name: "rating", label: "Rating (1-5)", type: "number" },
      ]} />
  )],
  posts: ["Blog posts", FileText, () => <Posts />],
  stats: ["Stats numbers", BarChart3, () => (
    <ResourceManager endpoint="/stats-cards" noun="stat" titleOf={(x) => `${x.value}${x.suffix || ""}  ${x.label}`} subOf={(x) => "Counter under the hero"}
      fields={[
        { name: "value", label: "Number (e.g. 120)", type: "number", required: true }, { name: "suffix", label: "Suffix (e.g. + or h or %)" },
        { name: "label", label: "Label (e.g. Projects delivered)", required: true },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  packages: ["Packages", BadgeDollarSign, () => (
    <ResourceManager endpoint="/packages" noun="package" titleOf={(x) => x.name} subOf={(x) => `${x.price || ""}${x.popular ? " · most popular" : ""}`}
      fields={[
        { name: "name", label: "Package name", required: true }, { name: "price", label: "Price or tagline (e.g. From $500)" },
        { name: "description", label: "Short description", type: "textarea" }, { name: "features", label: "Features", type: "lines", hint: "One feature per line" },
        { name: "buttonText", label: "Button text" },
        { name: "popular", label: "Highlight as Most popular", type: "checkbox" },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  faqs: ["FAQ", HelpCircle, () => (
    <ResourceManager endpoint="/faqs" noun="question" titleOf={(x) => x.question} subOf={(x) => x.answer}
      fields={[
        { name: "question", label: "Question", required: true }, { name: "answer", label: "Answer", type: "textarea" },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  steps: ["Process steps", ListOrdered, () => (
    <ResourceManager endpoint="/steps" noun="step" titleOf={(x) => x.title} subOf={(x) => x.description}
      fields={[
        { name: "title", label: "Step title", required: true }, { name: "description", label: "Description", type: "textarea" },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  features: ["Why-us cards", ThumbsUp, () => (
    <ResourceManager endpoint="/features" noun="card" titleOf={(x) => x.title} subOf={(x) => x.description}
      fields={[
        { name: "title", label: "Title", required: true }, { name: "description", label: "Description", type: "textarea" },
        { name: "icon", label: "Icon", type: "select", options: iconNames },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  tools: ["Tech strip", Cpu, () => (
    <ResourceManager endpoint="/tools" noun="tool" titleOf={(x) => x.name} subOf={() => "Scrolling strip under the hero"}
      fields={[
        { name: "name", label: "Tool or technology name", required: true },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  about: ["About page cards", Info, () => (
    <ResourceManager endpoint="/about-cards" noun="card" titleOf={(x) => x.title} subOf={(x) => `${x.section === "story" ? "Our story" : "Values"} · ${x.description || ""}`}
      fields={[
        { name: "section", label: "Where it appears", type: "select", options: ["story", "values"], hint: "story = cards beside Who we are. values = the What you can expect row." },
        { name: "title", label: "Title", required: true }, { name: "description", label: "Description", type: "textarea" },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  sitetext: ["Site text", Type, () => <SiteText />],
  contactinfo: ["Contact details", Phone, () => (
    <ResourceManager endpoint="/contact-info" noun="contact card" titleOf={(x) => `${x.label ? x.label + ": " : ""}${x.value}`} subOf={(x) => x.link || "No link"}
      fields={[
        { name: "label", label: "Label (e.g. Email, Phone, Office)" }, { name: "value", label: "Text shown (e.g. hello@yourdomain.com)", required: true },
        { name: "link", label: "Link (optional)", hint: "mailto:you@site.com, tel:+1234567890 or https://..." },
        { name: "icon", label: "Icon", type: "select", options: contactIconNames },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  socials: ["Social links", Share2, () => (
    <ResourceManager endpoint="/socials" noun="social link" titleOf={(x) => x.name} subOf={(x) => `${x.handle || ""}  ${x.url}`}
      fields={[
        { name: "name", label: "Network name (e.g. Instagram)", required: true }, { name: "handle", label: "Handle or number shown (e.g. @yourname)" },
        { name: "url", label: "Link (https://...)", required: true },
        { name: "icon", label: "Icon", type: "select", options: socialIconNames }, { name: "color", label: "Hover colour", type: "color" },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  options: ["Form dropdowns", SlidersHorizontal, () => (
    <ResourceManager endpoint="/options" noun="option" titleOf={(x) => x.label} subOf={(x) => (x.type === "budget" ? "Budget dropdown" : "Timeline dropdown")}
      fields={[
        { name: "type", label: "Dropdown", type: "select", options: ["budget", "timeline"], required: true },
        { name: "label", label: "Option text (e.g. $500 - $2,000)", required: true },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  nextsteps: ["What happens next", Footprints, () => (
    <ResourceManager endpoint="/next-steps" noun="step" titleOf={(x) => x.text} subOf={() => "Numbered list on the Contact page"}
      fields={[
        { name: "text", label: "Step text", type: "textarea", required: true },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  footerlinks: ["Footer links", Link2, () => (
    <ResourceManager endpoint="/footer-links" noun="link" titleOf={(x) => x.label} subOf={(x) => `${x.group === "services" ? "Services column" : "Quick links column"}  ${x.url}`}
      fields={[
        { name: "group", label: "Column", type: "select", options: ["quick", "services"], hint: "quick = Quick links column, services = Services column" },
        { name: "label", label: "Link text", required: true }, { name: "url", label: "Link (e.g. /about or https://...)", required: true },
        { name: "order", label: "Position (1 shows first)", type: "number" }, { name: "isActive", label: "Show on website", type: "checkbox", defaultChecked: true },
      ]} />
  )],
  account: ["My account", KeyRound, () => <Account />],
};

const groups = [
  ["", ["overview", "leads"]],
  ["Content", ["projects", "services", "team", "testimonials", "posts"]],
  ["Home page cards", ["stats", "packages", "faqs", "steps", "features", "tools"]],
  ["Contact page and footer", ["contactinfo", "socials", "options", "nextsteps", "footerlinks"]],
  ["Pages and text", ["about", "sitetext"]],
  ["Settings", ["account"]],
];

export default function Dashboard() {
  const { logout } = useAuth();
  const [tab, setTab] = useState("overview");
  const [label, , render] = screens[tab];

  return (
    <div className="min-h-screen bg-soft md:flex">
      <Seo title="Admin" />
      <aside className="bg-night text-night-fg md:w-64 p-5 md:min-h-screen flex md:block gap-2 overflow-x-auto md:sticky md:top-0 md:h-screen md:overflow-y-auto shrink-0">
        <Link to="/" className="hidden md:flex items-center gap-2 text-2xl font-heading font-extrabold text-white mb-8"><Brand /></Link>
        {groups.map(([heading, keys]) => (
          <div key={heading || "main"} className="flex md:block gap-2 md:mb-4">
            {heading && <p className="hidden md:block text-[11px] uppercase tracking-[0.16em] text-night-fg/60 px-4 mb-1.5">{heading}</p>}
            {keys.map((k) => {
              const [name, I] = screens[k];
              return (
                <button key={k} onClick={() => setTab(k)} aria-current={tab === k}
                  className={`flex items-center gap-3 w-full text-left px-4 py-2.5 rounded-lg mb-1 whitespace-nowrap text-sm transition ${tab === k ? "bg-gradient-to-r from-brand to-violet text-white shadow-glow" : "hover:bg-white/10"}`}>
                  <I size={17} /> {name}
                </button>
              );
            })}
          </div>
        ))}
        <button onClick={logout} className="flex items-center gap-3 w-full text-left px-4 py-2.5 rounded-lg hover:bg-white/10 md:mt-8 whitespace-nowrap">
          <LogOut size={18} /> Log out
        </button>
        <ThemeToggle className="shrink-0 md:mt-4 !bg-white/10 !text-white !border-white/10" />
      </aside>
      <main className="flex-1 p-6 md:p-10 overflow-x-auto">
        <h1 className="text-2xl md:text-3xl font-extrabold mb-6">{label}</h1>
        {/* key resets form state when switching screens */}
        <div key={tab}>{render(setTab)}</div>
      </main>
    </div>
  );
}
