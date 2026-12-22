import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

// Editable website text. The admin dashboard (Site text) overrides any of these; anything left
// blank there falls back to the default below, so the site never shows an empty headline.
export const siteDefaults = {
  heroBadge: "Now booking new projects for 2027",
  heroTitleStart: "We build",
  heroTitleHighlight: "websites & apps",
  heroTitleEnd: "that win customers.",
  heroSubtitle: "Designers and developers in one team. Fixed quotes, weekly updates and one point of contact, from first sketch to launch day.",
  heroPrimaryButton: "Get a free quote",
  heroSecondaryButton: "See our work",
  heroPoints: "Reply within 24 hours\nFixed price, no surprises\nYou own everything",
  heroRatingText: "Loved by growing businesses",
  heroStatValue: "+240%",
  heroStatLabel: "more leads",
  heroLaunchTitle: "Launched!",
  heroLaunchLabel: "2 weeks ahead",
  processTitle: "How a project runs",
  processSubtitle: "Four simple steps from idea to launch.",
  whyTitle: "Why hire a team instead of a single freelancer",
  packagesTitle: "Pick a starting point",
  packagesSubtitle: "Every project gets a fixed quote. These are common ways to start.",
  faqTitle: "Questions, answered",
  ctaTitle: "Have a project in mind?",
  ctaSubtitle: "Tell us what you need. You will get a quote within 24 hours.",
  ctaButton: "Request a quote",
  contactEmail: "hello@qubix.studio",
  contactReply: "We reply within 24 hours",
  footerAbout: "A freelance team of designers and developers building websites, apps and brands.",
  // Integrations: empty = switched off
  calendlyUrl: "",
  whatsappNumber: "",
  whatsappMessage: "Hi Qubix, I'd like to talk about a project.",
  gaId: "",
  searchConsoleCode: "",
  chatbotGreeting: "Hi! Ask me about our services, pricing or timelines, or leave your details for the team.",
};

const Ctx = createContext(siteDefaults);

export function SiteProvider({ children }) {
  const [site, setSite] = useState(siteDefaults);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    api.get("/site")
      .then((r) => {
        const saved = Object.fromEntries(Object.entries(r.data || {}).filter(([, v]) => typeof v === "string" && v.trim() !== ""));
        setSite({ ...siteDefaults, ...saved });
      })
      .catch(() => { /* keep defaults when the API is unreachable */ })
      .finally(() => setLoaded(true));
  }, []);
  return <Ctx.Provider value={{ ...site, loaded }}>{children}</Ctx.Provider>;
}

export const useSite = () => useContext(Ctx);
