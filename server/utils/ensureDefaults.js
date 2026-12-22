const M = require("../models");
const D = require("../defaults");

const sets = [
  ["stats", M.Stat, D.stats], ["packages", M.Package, D.packages], ["faqs", M.Faq, D.faqs],
  ["steps", M.ProcessStep, D.steps], ["features", M.Feature, D.features], ["tools", M.Tool, D.tools],
  ["aboutCards", M.AboutCard, D.aboutCards],
];

// Runs once per collection (remembered in the Meta collection). So existing databases get the new
// cards automatically, and cards you delete in the admin never come back on restart.
module.exports = async function ensureDefaults(force = false) {
  for (const [name, Model, rows] of sets) {
    const flag = `seeded:${name}`;
    if (!force && (await M.Meta.findOne({ key: flag }))) continue;
    if (force) await Model.deleteMany();
    if (force || (await Model.countDocuments()) === 0) await Model.insertMany(rows);
    await M.Meta.updateOne({ key: flag }, { $set: { value: true } }, { upsert: true });
  }
};
