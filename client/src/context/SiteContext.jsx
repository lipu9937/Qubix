import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

// Editable website text. The admin dashboard (Site text) overrides any of these; anything left
// blank there falls back to the default below, so the site never shows an empty headline.
export const siteDefaults = {
  brandName: "Qubix",
  siteDomain: "qubix.studio",
  seoTagline: "Websites, apps and brands",
  aboutTitle: "About us",
  aboutSubtitle: "A small team of freelancers who work like one studio.",
  aboutEyebrow: "Our story",
  aboutWhoTitle: "Who we are",
  aboutWhoText1: "We are independent designers and developers who joined forces so clients get everything in one place: strategy, design, development and support.",
  aboutWhoText2: "We work remotely with clients around the world and keep every project simple, transparent and on schedule.",
  aboutValuesTitle: "What you can expect",
  servicesTitle: "Services",
  servicesSubtitle: "Websites, apps and brand design, built around your goals.",
  portfolioTitle: "Portfolio",
  portfolioSubtitle: "Websites, apps and brands we have built.",
  teamTitle: "Our team",
  teamSubtitle: "The people you will work with.",
  blogTitle: "Blog",
  blogSubtitle: "Practical notes on building websites, apps and brands.",
  contactTitle: "Request a quote",
  contactCrumb: "Contact",
  contactSubtitle: "Tell us about your project. We reply within 24 hours.",
  contactNamePlaceholder: "Your name",
  contactMessagePlaceholder: "Tell us about your project",
  contactButton: "Send request",
  contactSuccess: "Thanks! We'll reply within 24 hours.",
  contactAutoReply: "Thanks for your project request. Our team will reply within 24 hours.",
  contactMapUrl: "",
  socialsTitle: "Follow us everywhere",
  socialsSubtitle: "Message us or follow our work on any of these platforms.",
  nextTitle: "What happens next",
  footerQuickTitle: "Quick links",
  footerServicesTitle: "Services",
  footerContactTitle: "Get in touch",
  footerCopyright: "© {year} {brand}. All rights reserved.",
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
  footerAbout: "A freelance team of designers and developers building websites, apps and brands.",
};

const Ctx = createContext(siteDefaults);

export function SiteProvider({ children }) {
  const [site, setSite] = useState(siteDefaults);
  useEffect(() => {
    api.get("/site")
      .then((r) => {
        const saved = Object.fromEntries(Object.entries(r.data || {}).filter(([, v]) => typeof v === "string" && v.trim() !== ""));
        setSite({ ...siteDefaults, ...saved });
      })
      .catch(() => { /* keep defaults when the API is unreachable */ });
  }, []);
  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
}

export const useSite = () => useContext(Ctx);
