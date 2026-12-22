import { useSite } from "../../context/SiteContext";
import { whatsappLink, track } from "../../lib/integrations";

export const WhatsAppIcon = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 21l1.7-4.9A8.6 8.6 0 1 1 8 19.3L3 21z" />
    <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2.3-1-.9 1a6 6 0 0 1-2.7-2.7l1-.9-1-2.3L9 8.5z" />
  </svg>
);

// Floating chat button. Appears once a number is saved in Admin > Site text.
export default function WhatsAppButton() {
  const url = whatsappLink(useSite());
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" title="Chat on WhatsApp"
      onClick={() => track("whatsapp_click")}
      className="fixed bottom-[calc(5.5rem+var(--fab-offset,0px))] right-5 z-40 w-12 h-12 rounded-full bg-[#25D366] text-white shadow-soft flex items-center justify-center transition hover:-translate-y-0.5">
      <WhatsAppIcon />
    </a>
  );
}
