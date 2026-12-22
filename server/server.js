require("dotenv").config();
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");
const crud = require("./utils/crud");
const { Service, Project, Testimonial, TeamMember, Stat, Package, Faq, ProcessStep, Feature, Tool, AboutCard } = require("./models");
const ensureDefaults = require("./utils/ensureDefaults");

const app = express();
connectDB();
app.use(require("./routes/seo").files); // /robots.txt and /sitemap.xml
// Load default cards (stats, packages, FAQ...) the first time the database is connected
require("mongoose").connection.once("open", () => ensureDefaults().catch((e) => console.error("Could not load default cards:", e.message)));

// Behind Render/Railway/Vercel proxies: needed for rate limiting and correct client IPs
app.set("trust proxy", 1);

// Content Security Policy. Besides this server we allow: https images (project/team photos),
// Calendly (booking iframe), Google Analytics, and the inline theme script in index.html (by hash).
const dist = path.join(__dirname, "../client/dist");
const indexFile = path.join(dist, "index.html");
const indexHtml = fs.existsSync(indexFile) ? fs.readFileSync(indexFile, "utf8") : null;
const inlineHashes = [...(indexHtml || "").matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  (m) => `'sha256-${crypto.createHash("sha256").update(m[1]).digest("base64")}'`
);
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "img-src": ["'self'", "data:", "https:"],
        "script-src": ["'self'", ...inlineHashes, "https://www.googletagmanager.com"],
        "connect-src": ["'self'", "https://*.google-analytics.com", "https://*.analytics.google.com", "https://*.googletagmanager.com"],
        "frame-src": ["'self'", "https://calendly.com"],
      },
    },
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CLIENT_URL may hold several origins separated by commas. Local dev origins are always allowed.
const allowed = [
  ...(process.env.CLIENT_URL || "").split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean),
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];
app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)),
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

app.get("/api/health", (req, res) =>
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" })
);

// Fail fast with a clear message when MongoDB is down, instead of hanging for ~10 seconds
app.use("/api", (req, res, next) =>
  mongoose.connection.readyState === 1
    ? next()
    : res.status(503).json({ message: "Database is not connected. Start MongoDB or check MONGO_URI in server/.env." })
);

app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }), require("./routes/auth"));
app.use("/api/posts", require("./routes/posts"));
app.use("/api/leads", require("./routes/leads"));
app.use("/api", require("./routes/misc")); // /subscribe, /stats
app.use("/api/services", crud(Service, { filter: { isActive: true }, sort: { createdAt: 1 }, bySlug: true }));
app.use("/api/projects", crud(Project, { sort: { featured: -1, createdAt: -1 } }));
app.use("/api/testimonials", require("./routes/reviews")); // public "share your feedback" form
app.use("/api/testimonials", crud(Testimonial, { filter: { isActive: { $ne: false } } }));
app.use("/api/chat", require("./routes/chat"));
app.use("/api/team", crud(TeamMember, { sort: { order: 1 } }));
const live = { filter: { isActive: true }, sort: { order: 1, createdAt: 1 } };
app.use("/api/stats-cards", crud(Stat, live));
app.use("/api/packages", crud(Package, live));
app.use("/api/faqs", crud(Faq, live));
app.use("/api/steps", crud(ProcessStep, live));
app.use("/api/features", crud(Feature, live));
app.use("/api/tools", crud(Tool, live));
app.use("/api/about-cards", crud(AboutCard, live));
app.use("/api/site", require("./routes/site"));
app.use("/api", (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` }));

// Integrated mode: if the client has been built, Express serves it too (one server, one port)
if (indexHtml) {
  app.use(express.static(dist, { index: false }));
  app.get("*", require("./routes/seo").page(indexHtml)); // adds the Search Console verification tag
} else {
  // Dev mode: the website runs on the Vite server, so "/" on this port has no page.
  const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173").split(",")[0].trim();
  app.get("/", (req, res) =>
    res.type("html").send(
      `<h2>Qubix API is running</h2>
       <p>This port only serves the API. Open the website at <a href="${clientUrl}">${clientUrl}</a>.</p>
       <p>Health check: <a href="/api/health">/api/health</a></p>
       <p>To serve the site from this port, run <code>npm run build</code> and restart.</p>`
    )
  );
}

app.use(errorHandler);

const port = process.env.PORT || 5000;
app
  .listen(port, () => console.log(`Server running on http://localhost:${port}`))
  .on("error", (e) => {
    console.error(
      e.code === "EADDRINUSE"
        ? `Port ${port} is already in use. Change PORT in server/.env and the proxy target in client/vite.config.js.`
        : e
    );
    process.exit(1);
  });
