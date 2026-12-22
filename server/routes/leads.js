const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { z } = require("zod");
const { Lead } = require("../models");
const auth = require("../middleware/auth");
const ah = require("../utils/asyncHandler");
const sendEmail = require("../utils/sendEmail");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: "Too many requests. Please try again in a few minutes." },
});

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const opt = z.string().trim().max(200).optional();
const leadSchema = z.object({
  type: z.enum(["inquiry", "quote", "chat"]).default("quote"),
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().max(200).email("Enter a valid email"),
  phone: opt, company: opt, service: z.string().trim().max(500).optional(), budget: opt, timeline: opt,
  subject: opt, contactMethod: opt, projectType: opt,
  features: z.array(z.string().trim().max(80)).max(20).optional(),
  referenceUrl: z.string().trim().max(500).optional(),
  message: z.string().trim().min(10, "Please add more detail").max(5000),
  consent: z.literal(true, { errorMap: () => ({ message: "Please accept the privacy policy" }) }),
  website: z.string().max(200).optional(), // honeypot: people never see this field, bots fill it
});

router.post("/", limiter, ah(async (req, res) => {
  const { consent, website, ...data } = leadSchema.parse(req.body);
  const thanks = { message: "Thanks! We'll reply within 24 hours." };
  if (website) return res.status(201).json(thanks); // silently drop spam
  Object.keys(data).forEach((k) => data[k] === "" && delete data[k]);
  const lead = await Lead.create({ ...data, consentAt: new Date() });

  // Fire-and-forget emails: the enquiry is already saved
  const label = { quote: "quotation request", inquiry: "enquiry", chat: "chatbot enquiry" }[lead.type];
  const rows = [
    ["Name", lead.name], ["Email", lead.email], ["Phone", lead.phone], ["Company", lead.company],
    ["Subject", lead.subject], ["Preferred contact", lead.contactMethod], ["Services", lead.service],
    ["Project type", lead.projectType], ["Features", lead.features?.join(", ")], ["Budget", lead.budget],
    ["Timeline", lead.timeline], ["Reference", lead.referenceUrl], ["Message", lead.message],
  ].filter(([, v]) => v).map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join("");
  sendEmail({ to: process.env.NOTIFY_EMAIL || process.env.EMAIL_USER, subject: `New ${label}: ${lead.name}`, html: rows });
  sendEmail({
    to: lead.email,
    subject: `We received your ${label}`,
    html: `<p>Hi ${esc(lead.name)},</p><p>Thanks for your ${label}. Our team will reply within 24 hours.</p><p>The ${esc(process.env.BRAND_NAME || "Qubix")} team</p>`,
  });

  res.status(201).json(thanks);
}));

router.get("/", auth, ah(async (req, res) => {
  const { status, type, q } = z.object({ status: z.string().optional(), type: z.string().optional(), q: z.string().max(100).optional() }).parse(req.query);
  const filter = {};
  if (status) filter.status = status;
  // Old records have no "type" field: they are quote requests
  if (type) filter.type = type === "quote" ? { $in: ["quote", null] } : type;
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: rx }, { email: rx }, { company: rx }, { subject: rx }, { message: rx }];
  }
  res.json(await Lead.find(filter).sort({ createdAt: -1 }));
}));

const updateSchema = z.object({
  status: z.enum(["new", "contacted", "quoted", "won", "closed"]).optional(),
  notes: z.string().max(5000).optional(),
  quoteAmount: z.string().trim().max(100).optional(),
});

router.patch("/:id", auth, ah(async (req, res) => {
  const changes = updateSchema.parse(req.body);
  const lead = await Lead.findByIdAndUpdate(req.params.id, changes, { new: true });
  lead ? res.json(lead) : res.status(404).json({ message: "Lead not found" });
}));

router.delete("/:id", auth, ah(async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
}));

module.exports = router;
