// Helpers for WhatsApp, Calendly and Google Analytics. All values come from Admin > Site text.
export const whatsappLink = (site) => {
  const number = (site.whatsappNumber || "").replace(/\D/g, "");
  if (number.length < 8) return "";
  return `https://wa.me/${number}${site.whatsappMessage ? `?text=${encodeURIComponent(site.whatsappMessage)}` : ""}`;
};

export const calendlyLink = (site) => {
  const url = (site.calendlyUrl || "").trim();
  return /^https:\/\/calendly\.com\/[\w.-]+/.test(url) ? url : "";
};

export const gaId = (site) => {
  const id = (site.gaId || "").trim().toUpperCase();
  return /^G-[A-Z0-9]{4,20}$/.test(id) ? id : "";
};

// Does nothing until the visitor has accepted analytics cookies.
export const track = (event, params) => window.gtag?.("event", event, params);
