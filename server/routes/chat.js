// Chatbot for first enquiries. It is rule-based: no AI service, API key or running cost.
// Answers come from your own services, packages and FAQ (edit them in /admin).
const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { z } = require("zod");
const { Service, Package, Faq } = require("../models");
const ah = require("../utils/asyncHandler");

const limiter = rateLimit({ windowMs: 5 * 60 * 1000, max: 40, message: { message: "You're sending messages very quickly. Please wait a moment." } });

const links = {
  quote: { label: "Request a quote", to: "/quote" },
  book: { label: "Book a meeting", to: "/book" },
  services: { label: "See services", to: "/services" },
  portfolio: { label: "See our work", to: "/portfolio" },
  contact: { label: "Contact form", to: "/contact" },
};
const suggestions = ["Services", "Pricing", "Timeline", "Book a meeting", "Leave my details"];

const stop = new Set("a an and are can do does for how i in is it me my of on or our the to we what when who will with you your much long after".split(" "));
const words = (s) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => !stop.has(w)).map((w) => w.replace(/s$/, ""));

// FAQ entry that shares the most meaningful words with the question
function bestFaq(message, faqs) {
  const asked = new Set(words(message));
  let best = null, top = 0;
  for (const f of faqs) {
    const own = words(f.question);
    const hits = own.filter((w) => asked.has(w)).length;
    const score = own.length ? hits / own.length : 0;
    if (hits && score > top) { best = f; top = score; }
  }
  return top >= 0.5 ? best : null;
}

async function answer(message) {
  const m = message.toLowerCase();
  const has = (re) => re.test(m);

  if (has(/^(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening))\b[\s!.]*$/))
    return { reply: "Hello! I can tell you about our services, pricing and timelines, or take your details so the team can reply." };
  if (has(/\b(book|meeting|schedule|appointment|calendly|call)\b/))
    return { reply: "You can pick a time that suits you on our booking page.", actions: [links.book] };
  if (has(/\b(human|person|agent|someone|whatsapp|phone|email|contact|talk)\b/))
    return { reply: "The team can take over from here. Leave your details, or use the contact form.", actions: [links.contact], offerHandoff: true };
  if (has(/\b(quote|quotation|estimate|hire|start a project)\b/))
    return { reply: "Tell us the scope and budget in the quotation form and we'll send a quote.", actions: [links.quote] };

  const faqs = await Faq.find({ isActive: true }).sort({ order: 1 });
  const faq = bestFaq(message, faqs);
  if (faq?.answer) return { reply: faq.answer };

  if (has(/\b(price|pricing|cost|budget|package|charge|rate|fee)s?\b/)) {
    const plans = await Package.find({ isActive: true }).sort({ order: 1 });
    const list = plans.map((p) => `• ${p.name}: ${p.price || "ask us"}`).join("\n");
    return { reply: `Every project gets a fixed quote.${list ? ` Common starting points:\n${list}` : ""}`, actions: [links.quote] };
  }
  if (has(/\b(how long|timeline|time|duration|deadline|weeks?|days?)\b/)) {
    const t = faqs.find((f) => /long|time/i.test(f.question));
    return { reply: t?.answer || "It depends on the scope. Send us the details and we'll confirm a timeline.", actions: [links.quote] };
  }
  const services = await Service.find({ isActive: true }).sort({ createdAt: 1 });
  const match = services.find((s) => words(s.title).some((w) => !["development", "design"].includes(w) && words(m).includes(w)));
  if (match) return { reply: `${match.title}: ${match.shortDescription || ""}`, actions: [{ label: `About ${match.title}`, to: `/services/${match.slug}` }, links.quote] };
  if (has(/\b(services?|website|web|app|design|logo|brand|store|shop|seo)\b/))
    return { reply: services.length ? `We offer:\n${services.map((s) => `• ${s.title}`).join("\n")}` : "We build websites, apps and brand identities.", actions: [links.services] };
  if (has(/\b(portfolio|work|projects?|examples?)\b/)) return { reply: "Have a look at some of our projects.", actions: [links.portfolio] };
  if (has(/\b(thanks|thank you|bye)\b/)) return { reply: "You're welcome! I'm here if you have more questions." };

  return { reply: "I don't have an answer for that. Leave your details and someone from the team will reply.", offerHandoff: true };
}

router.post("/", limiter, ah(async (req, res) => {
  const { message } = z.object({ message: z.string().trim().min(1, "Type a message").max(500) }).parse(req.body);
  res.json({ ...(await answer(message)), suggestions });
}));

module.exports = router;
