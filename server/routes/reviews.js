// Public testimonial submissions. They stay hidden until the admin approves them
// (Admin > Testimonials > click the eye icon).
const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { z } = require("zod");
const { Testimonial } = require("../models");
const ah = require("../utils/asyncHandler");

const limiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: { message: "Too many submissions. Please try again later." } });

const schema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().max(200).email("Enter a valid email"),
  role: z.string().trim().max(100).optional(),
  company: z.string().trim().max(100).optional(),
  rating: z.coerce.number().int().min(1).max(5),
  quote: z.string().trim().min(20, "Please write at least 20 characters").max(600),
  consent: z.literal(true, { errorMap: () => ({ message: "Please give permission to publish your feedback" }) }),
  website: z.string().max(200).optional(), // honeypot
});

router.post("/submit", limiter, ah(async (req, res) => {
  const { consent, website, ...data } = schema.parse(req.body);
  if (!website) await Testimonial.create({ ...data, source: "client", isActive: false });
  res.status(201).json({ message: "Thank you! Your feedback will appear once we've reviewed it." });
}));

module.exports = router;
