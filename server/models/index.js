const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { Schema, model } = mongoose;

const slugify = (s = "") => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const autoSlug = (schema) =>
  schema.pre("validate", function () {
    if (!this.slug && this.title) this.slug = slugify(this.title);
  });

const userSchema = new Schema({
  name: String,
  email: { type: String, unique: true, required: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "editor"], default: "admin" },
}, { timestamps: true });
userSchema.pre("save", async function () {
  if (this.isModified("password")) this.password = await bcrypt.hash(this.password, 10);
});
userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

const leadSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: String,
  company: String,
  service: String,
  budget: String,
  timeline: String,
  message: { type: String, required: true },
  status: { type: String, enum: ["new", "contacted", "closed"], default: "new" },
}, { timestamps: true });

const serviceSchema = new Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  category: String,
  icon: String,
  shortDescription: String,
  description: String,
  benefits: [String],
  process: [{ step: String, detail: String }],
  faqs: [{ question: String, answer: String }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
autoSlug(serviceSchema);

const postSchema = new Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  excerpt: String,
  content: String,
  coverImage: String,
  category: String,
  tags: [String],
  author: String,
  readTime: Number,
  published: { type: Boolean, default: false },
}, { timestamps: true });
autoSlug(postSchema);
postSchema.pre("validate", function () {
  if (this.content) this.readTime = Math.max(1, Math.round(this.content.split(/\s+/).length / 200));
});

const projectSchema = new Schema({
  title: { type: String, required: true },
  client: String,
  category: String,           // e.g. Web, Mobile, Design, Branding
  description: String,
  result: String,
  techStack: [String],
  liveUrl: String,
  image: String,
  featured: { type: Boolean, default: false },
}, { timestamps: true });

const testimonialSchema = new Schema({
  name: String, role: String, company: String, photo: String,
  quote: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  isFeatured: { type: Boolean, default: true },
}, { timestamps: true });

const teamSchema = new Schema({
  name: { type: String, required: true },
  role: String, bio: String, photo: String, linkedin: String, portfolio: String, skills: [String],
  order: { type: Number, default: 0 },
});

const subscriberSchema = new Schema({
  email: { type: String, unique: true, required: true, lowercase: true },
  subscribedAt: { type: Date, default: Date.now },
});

// ---- Editable website cards (all managed from /admin) ----
const card = (extra) => new Schema({ ...extra, order: { type: Number, default: 0 }, isActive: { type: Boolean, default: true } }, { timestamps: true });

const statSchema = card({ value: { type: Number, default: 0 }, suffix: String, label: { type: String, required: true } });
const packageSchema = card({ name: { type: String, required: true }, price: String, description: String, features: [String], popular: { type: Boolean, default: false }, buttonText: String });
const faqSchema = card({ question: { type: String, required: true }, answer: String });
const stepSchema = card({ title: { type: String, required: true }, description: String });
const featureSchema = card({ title: { type: String, required: true }, description: String, icon: String });
const toolSchema = card({ name: { type: String, required: true } });
const aboutCardSchema = card({ title: { type: String, required: true }, description: String, section: { type: String, enum: ["story", "values"], default: "values" } });

const contactInfoSchema = card({ label: String, value: { type: String, required: true }, link: String, icon: String });
const socialSchema = card({ name: { type: String, required: true }, handle: String, url: { type: String, required: true }, icon: String, color: String });
const formOptionSchema = card({ type: { type: String, enum: ["budget", "timeline"], required: true }, label: { type: String, required: true } });
const footerLinkSchema = card({ group: { type: String, enum: ["quick", "services"], default: "quick" }, label: { type: String, required: true }, url: { type: String, required: true } });
const nextStepSchema = card({ text: { type: String, required: true } });

// Key/value store: "site" holds editable website text, "seeded:*" remembers which defaults were loaded
const metaSchema = new Schema({ key: { type: String, unique: true, required: true }, value: Schema.Types.Mixed });

module.exports = {
  Stat: model("Stat", statSchema),
  Package: model("Package", packageSchema),
  Faq: model("Faq", faqSchema),
  ProcessStep: model("ProcessStep", stepSchema),
  Feature: model("Feature", featureSchema),
  Tool: model("Tool", toolSchema),
  AboutCard: model("AboutCard", aboutCardSchema),
  ContactInfo: model("ContactInfo", contactInfoSchema),
  Social: model("Social", socialSchema),
  FormOption: model("FormOption", formOptionSchema),
  FooterLink: model("FooterLink", footerLinkSchema),
  NextStep: model("NextStep", nextStepSchema),
  Meta: model("Meta", metaSchema),
  User: model("User", userSchema),
  Lead: model("Lead", leadSchema),
  Service: model("Service", serviceSchema),
  Post: model("Post", postSchema),
  Project: model("Project", projectSchema),
  Testimonial: model("Testimonial", testimonialSchema),
  TeamMember: model("TeamMember", teamSchema),
  Subscriber: model("Subscriber", subscriberSchema),
};
