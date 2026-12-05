import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import useCards from "../../hooks/useCards";
import { useSite } from "../../context/SiteContext";
import { getIcon, safeUrl } from "./iconMap";

// Social links are managed in admin > Social links.
// variant "cards": icon + name + handle (Contact page)   variant "icons": round icon buttons (Footer)
export default function SocialLinks({ variant = "cards" }) {
  const site = useSite();
  const socials = useCards("/socials").filter((x) => safeUrl(x.url));
  if (!socials.length) return null;

  if (variant === "icons") {
    return (
      <ul className="flex flex-wrap gap-2.5" aria-label="Our social media">
        {socials.map(({ _id, name, url, icon, color }) => {
          const I = getIcon(icon);
          return (
            <li key={_id}>
              <a href={safeUrl(url)} target="_blank" rel="noopener noreferrer" aria-label={name} title={name} style={{ "--c": color || "#525AFF" }}
                className="w-9 h-9 rounded-full bg-white/10 text-night-fg flex items-center justify-center transition duration-200 hover:text-white hover:bg-[color:var(--c)] hover:-translate-y-0.5">
                <I size={17} />
              </a>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-1">{site.socialsTitle}</h2>
      <p className="text-sm text-slate-500 mb-4">{site.socialsSubtitle}</p>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
        {socials.map(({ _id, name, handle, url, icon, color }, i) => {
          const I = getIcon(icon);
          return (
            <Reveal as="li" key={_id} delay={(i % 4) * 0.05}>
              <a href={safeUrl(url)} target="_blank" rel="noopener noreferrer" aria-label={`${name}: ${handle}`} style={{ "--c": color || "#525AFF" }}
                className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-surface p-3 transition duration-200 hover:border-[color:var(--c)] hover:-translate-y-0.5 hover:shadow-soft">
                <span className="w-10 h-10 shrink-0 rounded-lg bg-soft text-ink flex items-center justify-center transition duration-200 group-hover:text-white group-hover:bg-[color:var(--c)]">
                  <I size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink leading-tight">{name}</span>
                  <span className="block text-xs text-slate-500 truncate">{handle}</span>
                </span>
                <ArrowUpRight size={16} className="text-slate-400 transition group-hover:text-ink group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </Reveal>
          );
        })}
      </ul>
    </div>
  );
}
