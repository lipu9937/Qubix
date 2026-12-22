import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Star } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Loader from "../components/ui/Loader";
import { Field, Consent, Honeypot } from "../components/forms/Fields";
import useFetch from "../hooks/useFetch";
import api, { errMsg } from "../services/api";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().email("Enter a valid email"),
  role: z.string(),
  company: z.string(),
  rating: z.coerce.number().int().min(1, "Choose a rating").max(5),
  quote: z.string().trim().min(20, "Write at least 20 characters").max(600, "Keep it under 600 characters"),
  consent: z.literal(true, { errorMap: () => ({ message: "We need your permission to publish it" }) }),
  website: z.string().optional(),
});

export default function Testimonials() {
  const { data, loading, error } = useFetch("/testimonials");
  const [sent, setSent] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", role: "", company: "", rating: "", quote: "", consent: false, website: "" },
  });

  const onSubmit = async (values) => {
    try {
      const res = await api.post("/testimonials/submit", values);
      setSent(res.data.message);
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <PageHeader title="Client testimonials" crumb="Testimonials" subtitle="Feedback from the people we have worked with." />
      <section className="section">
        <div className="wrap">
          {loading ? <Loader /> : error ? <p role="alert" className="text-center text-red-600">{error}</p> : !data?.length ? (
            <p className="text-center text-slate-500">No testimonials yet. If we've worked together, share your feedback below.</p>
          ) : (
            <div className="columns-1 md:columns-2 lg:columns-3 gap-6">
              {data.map((t) => (
                <figure key={t._id} className="break-inside-avoid mb-6 bg-surface rounded-2xl border border-slate-200 shadow-soft p-6">
                  <div className="flex gap-1 text-pop mb-3" role="img" aria-label={`${t.rating || 5} out of 5 stars`}>
                    {Array.from({ length: t.rating || 5 }).map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                  </div>
                  <blockquote className="text-ink">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 text-sm"><span className="font-semibold">{t.name}</span><span className="block text-slate-500">{[t.role, t.company].filter(Boolean).join(", ")}</span></figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="section bg-soft">
        <div className="wrap max-w-2xl">
          <h2 className="text-3xl font-bold text-center mb-8">Share your feedback</h2>
          {sent ? <p role="status" className="bg-surface rounded-2xl border border-slate-200 p-8 text-center text-ink">{sent}</p> : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 bg-surface p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-soft">
              <Honeypot register={register} />
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Your name" error={errors.name}><input {...register("name")} className="field" /></Field>
                <Field label="Email (not published)" error={errors.email}><input {...register("email")} type="email" className="field" /></Field>
                <Field label="Role" optional><input {...register("role")} className="field" /></Field>
                <Field label="Company" optional><input {...register("company")} className="field" /></Field>
              </div>
              <Field label="Rating" error={errors.rating}>
                <select {...register("rating")} className="field"><option value="">Choose one</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}</select>
              </Field>
              <Field label="Your feedback" error={errors.quote}><textarea {...register("quote")} rows="4" maxLength={600} className="field" /></Field>
              <Consent register={register} error={errors.consent}>You may publish my name, role, company and feedback on this website.</Consent>
              <button disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">{isSubmitting ? "Sending..." : "Send feedback"}</button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
