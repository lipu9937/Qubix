import { useSite } from "../../context/SiteContext";

// Logo: first letter in a gradient badge, the rest as text. Change the name in admin > Site text.
export default function Brand({ badgeClass = "" }) {
  const { brandName } = useSite();
  const [first = "Q", ...rest] = [...(brandName || "Qubix")];
  return (
    <>
      <span className={`w-9 h-9 rounded-xl bg-gradient-to-br from-brand via-violet to-pop text-white flex items-center justify-center text-lg shadow-glow ${badgeClass}`}>{first.toUpperCase()}</span>
      <span>{rest.join("")}<span className="text-gradient">.</span></span>
    </>
  );
}
