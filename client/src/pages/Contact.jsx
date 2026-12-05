import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import PageHeader from "../components/ui/PageHeader";
import SocialLinks from "../components/ui/SocialLinks";
import useFetch from "../hooks/useFetch";
import api, { errMsg } from "../services/api";
import { useSite } from "../context/SiteContext";
import useCards from "../hooks/useCards";
import { getIcon, safeUrl, safeMapUrl } from "../components/ui/iconMap";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().optional(),
  company: z.string().optional(),
  service: z.string().optional(),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  message: z.string().min(10, "Please add more detail"),
});

export default function Contact() {
  const site = useSite();
  const [params] = useSearchParams();
  const { data: services } = useFetch("/services");
  // Everything below is managed in admin: dropdown options, contact cards and next steps
  const options = useCards("/options");
  const budgets = options.filter((o) => o.type === "budget");
  const timelines = options.filter((o) => o.type === "timeline");
  const info = useCards("/contact-info");
  const steps = useCards("/next-steps");
  const mapUrl = safeMapUrl(site.contactMapUrl);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema), defaultValues: { service: params.get("service") || "" } });

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post("/leads", values);
      toast.success(data.message || site.contactSuccess);
      reset();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };
  const Err = ({ k }) => errors[k] && <p className="text-red-600 text-sm mt-1">{errors[k].message}</p>;

  return (
    <>
      <PageHeader title={site.contactTitle} crumb={site.contactCrumb} subtitle={site.contactSubtitle} />
      <section className="section bg-soft">
        <div className="wrap grid lg:grid-cols-5 gap-10">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="lg:col-span-3 space-y-4 bg-surface p-5 sm:p-10 rounded-3xl border border-slate-200 shadow-glow">
            <div><input {...register("name")} placeholder={site.contactNamePlaceholder} aria-label="Your name" className="field" /><Err k="name" /></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><input {...register("email")} type="email" placeholder="Email" aria-label="Email" className="field" /><Err k="email" /></div>
              <input {...register("phone")} placeholder="Phone (optional)" aria-label="Phone" className="field" />
            </div>
            <input {...register("company")} placeholder="Company or brand (optional)" aria-label="Company" className="field" />
            <select {...register("service")} aria-label="Service" className="field">
              <option value="">What do you need?</option>
              {(services || []).map((s) => <option key={s._id} value={s.title}>{s.title}</option>)}
            </select>
            <div className="grid sm:grid-cols-2 gap-4">
              {budgets.length > 0 && <select {...register("budget")} aria-label="Budget" className="field"><option value="">Budget</option>{budgets.map((b) => <option key={b._id}>{b.label}</option>)}</select>}
              {timelines.length > 0 && <select {...register("timeline")} aria-label="Timeline" className="field"><option value="">Timeline</option>{timelines.map((t) => <option key={t._id}>{t.label}</option>)}</select>}
            </div>
            <div><textarea {...register("message")} rows="5" placeholder={site.contactMessagePlaceholder} aria-label="Project details" className="field" /><Err k="message" /></div>
            <button disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">{isSubmitting ? "Sending..." : site.contactButton}</button>
          </form>

          <div className="lg:col-span-2 space-y-8">
            {info.length > 0 && (
              <ul className="space-y-3 text-slate-700">
                {info.map((c, i) => {
                  const I = getIcon(c.icon);
                  const href = safeUrl(c.link);
                  const body = (
                    <>
                      <span className={`w-11 h-11 rounded-xl bg-gradient-to-br ${i % 2 ? "from-violet to-pop" : "from-brand to-violet"} text-white flex items-center justify-center shrink-0`}><I size={20} /></span>
                      <span className="min-w-0">
                        {c.label && <span className="block text-xs text-slate-500">{c.label}</span>}
                        <span className="block font-medium break-words">{c.value}</span>
                      </span>
                    </>
                  );
                  return <li key={c._id}>{href ? <a href={href} className="card flex items-center gap-4 p-4">{body}</a> : <div className="card flex items-center gap-4 p-4">{body}</div>}</li>;
                })}
              </ul>
            )}
            <SocialLinks />
            {steps.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-3">{site.nextTitle}</h2>
                <ol className="space-y-3 text-sm text-slate-600 list-decimal pl-5">
                  {steps.map((st) => <li key={st._id}>{st.text}</li>)}
                </ol>
              </div>
            )}
          </div>
        </div>
        {mapUrl && (
          <div className="wrap mt-10">
            <iframe src={mapUrl} title="Our location on the map" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-80 sm:h-96 rounded-3xl border border-slate-200 shadow-soft" />
          </div>
        )}
      </section>
    </>
  );
}
