import { Link } from "react-router-dom";

export function Field({ label, error, optional, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-ink mb-1.5">{label}{optional && <span className="font-normal text-slate-500"> (optional)</span>}</span>
      {children}
      {error && <span role="alert" className="block text-red-600 text-sm mt-1">{error.message}</span>}
    </label>
  );
}

export function Consent({ register, error, children }) {
  return (
    <div>
      <label className="flex items-start gap-3 text-sm text-slate-600">
        <input type="checkbox" {...register("consent")} className="mt-1 w-4 h-4 accent-brand shrink-0" />
        <span>{children || <>I agree to the <Link to="/privacy" target="_blank" className="text-brand underline">privacy policy</Link> and to being contacted about this request.</>}</span>
      </label>
      {error && <p role="alert" className="text-red-600 text-sm mt-1">{error.message}</p>}
    </div>
  );
}

// Hidden from people; spam bots fill it in and the server drops the submission
export const Honeypot = ({ register }) => (
  <input {...register("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px" />
);
