import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { CheckCircle2 } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Loader from "../components/ui/Loader";
import { Field, Consent, Honeypot } from "../components/forms/Fields";
import useFetch from "../hooks/useFetch";
import api, { errMsg } from "../services/api";
import { track } from "../lib/integrations";

// Edit these lists to match your pricing and offer
const projectTypes = ["New project", "Redesign of an existing product", "Add features", "Ongoing maintenance"];
const featureList = ["User accounts", "Online payments", "Admin panel", "Blog or CMS", "Booking system", "Chat", "Multiple languages", "SEO"];
const budgets = ["Under $500", "$500 - $2,000", "$2,000 - $5,000", "$5,000+", "Not sure yet"];
const timelines = ["As soon as possible", "Within 1 month", "2 to 3 months", "Flexible"];
const OTHER = "Other / not sure";

// A lone checkbox reports a string or false, so always turn the value into a list
const list = z.preprocess((v) => [].concat(v || []).filter(Boolean), z.array(z.string()));

const schema = z.object({
  services: list.refine((v) => v.length, "Choose at least one service"),
  projectType: z.string().min(1, "Choose a project type"),
  features: list,
  budget: z.string().min(1, "Choose a budget range"),
  timeline: z.string().min(1, "Choose a timeline"),
  message: z.string().trim().min(20, "Describe the project in at least 20 characters").max(5000, "Keep it under 5000 characters"),
  referenceUrl: z.string().trim().regex(/^$|^(https?:\/\/)?[^\s]+\.[^\s]+$/, "Enter a web address, like example.com"),
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().regex(/^$|^\+?[\d\s()-]{7,20}$/, "Enter a valid phone number"),
  company: z.string(),
  consent: z.literal(true, { errorMap: () => ({ message: "Please accept the privacy policy" }) }),
  website: z.string().optional(),
});

const Card = ({ title, children }) => (
  <fieldset className="bg-surface p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-soft">
    <legend className="sr-only">{title}</legend>
    <h2 className="text-xl font-bold mb-5" aria-hidden="true">{title}</h2>
    <div className="space-y-5">{children}</div>
  </fieldset>
);

const Choices = ({ options, name, register }) => (
  <div className="flex flex-wrap gap-2.5">
    {options.map((o) => (
      <label key={o} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm cursor-pointer has-[:checked]:border-brand has-[:checked]:bg-brand/10">
        <input type="checkbox" value={o} {...register(name)} className="w-4 h-4 accent-brand" /> {o}
      </label>
    ))}
  </div>
);

export default function Quote() {
  const [params] = useSearchParams();
  const { data, loading } = useFetch("/services");
  if (loading) return <Loader />;
  return <QuoteForm services={[...(data || []).map((s) => s.title), OTHER]} preset={params.get("service")} />;
}

function QuoteForm({ services, preset }) {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { services: services.includes(preset) ? [preset] : [], features: [], projectType: "", budget: "", timeline: "", message: "", referenceUrl: "", name: "", email: "", phone: "", company: "", consent: false, website: "" },
  });

  const onSubmit = async ({ services: chosen, ...values }) => {
    try {
      await api.post("/leads", { ...values, type: "quote", service: chosen.join(", ") });
      track("generate_lead", { form: "quotation" });
      setSent(true);
      window.scrollTo(0, 0);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const select = (name, label, options) => (
    <Field label={label} error={errors[name]}>
      <select {...register(name)} className="field"><option value="">Choose one</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </Field>
  );

  return (
    <>
      <PageHeader title="Request a quotation" crumb="Quote" subtitle="Describe your project and we'll send you a fixed price and timeline." />
      <section className="section bg-soft">
        <div className="wrap max-w-3xl">
          {sent ? (
            <div role="status" className="bg-surface rounded-3xl border border-slate-200 shadow-soft p-10 text-center">
              <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Quotation request sent</h2>
              <p className="text-slate-600 mb-6">We'll reply within 24 hours. You can also book a call to talk it through.</p>
              <div className="flex flex-wrap justify-center gap-3"><Link to="/book" className="btn-primary">Book a meeting</Link><Link to="/" className="btn-outline">Back to home</Link></div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
              <Honeypot register={register} />
              <Card title="What you need">
                <div>
                  <p className="text-sm font-semibold text-ink mb-2">Services</p>
                  <Choices options={services} name="services" register={register} />
                  {errors.services && <p role="alert" className="text-red-600 text-sm mt-1">{errors.services.message}</p>}
                </div>
                {select("projectType", "Project type", projectTypes)}
                <div><p className="text-sm font-semibold text-ink mb-2">Features <span className="font-normal text-slate-500">(optional)</span></p><Choices options={featureList} name="features" register={register} /></div>
              </Card>
              <Card title="Scope and budget">
                <div className="grid sm:grid-cols-2 gap-4">{select("budget", "Budget", budgets)}{select("timeline", "Timeline", timelines)}</div>
                <Field label="Project description" error={errors.message}><textarea {...register("message")} rows="6" className="field" /></Field>
                <Field label="Reference or current website" optional error={errors.referenceUrl}><input {...register("referenceUrl")} inputMode="url" className="field" /></Field>
              </Card>
              <Card title="Your details">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Full name" error={errors.name}><input {...register("name")} autoComplete="name" className="field" /></Field>
                  <Field label="Email" error={errors.email}><input {...register("email")} type="email" autoComplete="email" className="field" /></Field>
                  <Field label="Phone" optional error={errors.phone}><input {...register("phone")} type="tel" autoComplete="tel" className="field" /></Field>
                  <Field label="Company" optional><input {...register("company")} autoComplete="organization" className="field" /></Field>
                </div>
                <Consent register={register} error={errors.consent} />
                <button disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">{isSubmitting ? "Sending..." : "Send quotation request"}</button>
              </Card>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
