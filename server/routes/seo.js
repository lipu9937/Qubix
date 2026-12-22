// robots.txt, sitemap.xml and Google Search Console verification.
const router = require("express").Router();
const mongoose = require("mongoose");
const { Meta, Service, Post } = require("../models");
const ah = require("../utils/asyncHandler");

const siteUrl = (req) => (process.env.SITE_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
const xml = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const pages = ["/", "/about", "/services", "/portfolio", "/team", "/testimonials", "/insights", "/contact", "/quote", "/book", "/privacy", "/terms"];

router.get("/robots.txt", (req, res) =>
  res.type("text/plain").send(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteUrl(req)}/sitemap.xml\n`));

router.get("/sitemap.xml", ah(async (req, res) => {
  let paths = [...pages];
  if (mongoose.connection.readyState === 1) {
    const [services, posts] = await Promise.all([
      Service.find({ isActive: true }).select("slug"),
      Post.find({ published: true }).select("slug"),
    ]);
    paths = paths.concat(services.map((s) => `/services/${s.slug}`), posts.map((p) => `/insights/${p.slug}`));
  }
  const base = siteUrl(req);
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${xml(base + p)}</loc></url>`).join("\n")}\n</urlset>\n`);
}));

// Serves index.html with the verification tag. The code comes from Admin > Site text,
// or GOOGLE_SITE_VERIFICATION in server/.env.
const page = (html) => ah(async (req, res) => {
  let code = process.env.GOOGLE_SITE_VERIFICATION || "";
  if (mongoose.connection.readyState === 1) {
    const doc = await Meta.findOne({ key: "site" });
    code = doc?.value?.searchConsoleCode || code;
  }
  // Accept either the bare code or the whole <meta ...> tag pasted from Google
  code = (code.match(/content=["']([^"']+)["']/)?.[1] || code).trim();
  const tag = /^[A-Za-z0-9_-]{10,100}$/.test(code) ? `<meta name="google-site-verification" content="${code}" />\n  ` : "";
  res.type("html").send(tag ? html.replace("</head>", () => `${tag}</head>`) : html);
});

module.exports = { files: router, page };
