const router = require("express").Router();
const { Meta } = require("../models");
const auth = require("../middleware/auth");
const ah = require("../utils/asyncHandler");

const KEY = "site";

// Public: editable website text (hero, call-to-action, contact details, footer)
router.get("/", ah(async (req, res) => {
  const doc = await Meta.findOne({ key: KEY });
  res.json(doc?.value || {});
}));

// Admin: save text. Only short string values with simple key names are accepted.
router.put("/", auth, ah(async (req, res) => {
  const clean = {};
  for (const [k, v] of Object.entries(req.body || {})) {
    if (/^[a-zA-Z][a-zA-Z0-9]{0,40}$/.test(k) && typeof v === "string") clean[k] = v.slice(0, 1500);
  }
  const doc = await Meta.findOne({ key: KEY });
  const value = { ...(doc?.value || {}), ...clean };
  await Meta.updateOne({ key: KEY }, { $set: { value } }, { upsert: true });
  res.json(value);
}));

module.exports = router;
