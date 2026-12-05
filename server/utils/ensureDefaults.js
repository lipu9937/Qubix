const M = require("../models");
const D = require("../defaults");

const sets = [
  ["stats", M.Stat, D.stats], ["packages", M.Package, D.packages], ["faqs", M.Faq, D.faqs],
  ["steps", M.ProcessStep, D.steps], ["features", M.Feature, D.features], ["tools", M.Tool, D.tools],
  ["aboutCards", M.AboutCard, D.aboutCards],
  ["contactInfo", M.ContactInfo, D.contactInfo], ["socials", M.Social, D.socials], ["formOptions", M.FormOption, D.formOptions],
  ["footerLinks", M.FooterLink, D.footerLinks], ["nextSteps", M.NextStep, D.nextSteps],
];

// Runs once per collection (remembered in the Meta collection). So existing databases get the new
// cards automatically, and cards you delete in the admin never come back on restart.
module.exports = async function ensureDefaults(force = false) {
  for (const [name, Model, rows] of sets) {
    const flag = `seeded:${name}`;
    if (!force && (await M.Meta.findOne({ key: flag }))) continue;
    if (force) await Model.deleteMany();
    let data = rows;
    if (name === "contactInfo" && !force) {
      // Keep an email/reply text the admin already saved in "Site text" before contact cards existed
      const site = (await M.Meta.findOne({ key: "site" }))?.value || {};
      data = rows.map((r) => (r.icon === "Mail" && site.contactEmail ? { ...r, value: site.contactEmail, link: `mailto:${site.contactEmail}` } : r.icon === "Clock" && site.contactReply ? { ...r, value: site.contactReply } : r));
    }
    if (force || (await Model.countDocuments()) === 0) await Model.insertMany(data);
    await M.Meta.updateOne({ key: flag }, { $set: { value: true } }, { upsert: true });
  }
};
