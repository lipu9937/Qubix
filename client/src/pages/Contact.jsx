import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Mail, Clock, CalendarDays, Receipt } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import SocialLinks from "../components/ui/SocialLinks";
import { Field, Consent, Honeypot } from "../components/forms/Fields";
import { WhatsAppIcon } from "../components/integrations/WhatsAppButton";
import api, { errMsg } from "../services/api";
import { useSite } from "../context/SiteContext";
import { whatsappLink, track } from "../lib/integrations";

const subjects = ["General question", "New project", "Support for an existing project", "Partnership", "Careers"];

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().regex(/^$|^\+?[\d\s()-]{7,20}$/, "Enter a valid phone number"),
  company: z.string(),
  subject: z.string().min(1, "Choose a subject"),
  contactMethod: z.string(),
  message: z.string().trim().min(10, "Write at least 10 characters").max(5000, "Keep it under 5000 characters"),
  consent: z.literal(true, { errorMap: () => ({ message: "Please accept the privacy policy" }) }),
  website: z.string().optional(),
}).refine((v) => v.contactMethod === "Email" || v.phone, { path: ["phone"], message: "Add a phone number so we can reach you that way" });

const defaults = { name: "", email: "", phone: "", company: "", subject: "", contactMethod: "Email", message: "", consent: false, website: "" };

export default function Contact() {
  const site = useSite();
  const wa = whatsappLink(site);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: defaults });

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post("/leads", { ...values, type: "inquiry" });
      toast.success(data.message);
      track("generate_lead", { form: "inquiry" });
      reset();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const shortcut = "card flex items-center gap-4 p-4";
  const badge = "w-11 h-11 rounded-xl bg-gradient-to-br from-brand to-violet text-white flex items-center justify-center shrink-0";

  return (
    <>
      <PageHeader title="Contact us" crumb="Contact" subtitle={`Send us your question. ${site.contactReply}.`} />
      <section className="section bg-soft">
        <div className="wrap grid lg:grid-cols-5 gap-10">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="lg:col-span-3 space-y-5 bg-surface p-5 sm:p-10 rounded-3xl border border-slate-200 shadow-glow self-start">
            <h2 className="text-2xl font-bold">Send an enquiry</h2>
            <Honeypot register={register} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name" error={errors.name}><input {...register("name")} autoComplete="name" className="field" /></Field>
              <Field label="Email" error={errors.email}><input {...register("email")} type="email" autoComplete="email" className="field" /></Field>
              <Field label="Phone" optional error={errors.phone}><input {...register("phone")} type="tel" autoComplete="tel" className="field" /></Field>
              <Field label="Company" optional><input {...register("company")} autoComplete="organization" className="field" /></Field>
              <Field label="Subject" error={errors.subject}>
                <select {...register("subject")} className="field"><option value="">Choose one</option>{subjects.map((s) => <option key={s}>{s}</option>)}</select>
              </Field>
              <Field label="Reply to me by">
                <select {...register("contactMethod")} className="field"><option>Email</option><option>Phone call</option><option>WhatsApp</option></select>
              </Field>
            </div>
            <Field label="Message" error={errors.message}><textarea {...register("message")} rows="5" className="field" /></Field>
            <Consent register={register} error={errors.consent} />
            <button disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60">{isSubmitting ? "Sending..." : "Send enquiry"}</button>
          </form>

          <div className="lg:col-span-2 space-y-8">
            <ul className="space-y-3 text-slate-700">
              <li><Link to="/quote" className={shortcut}><span className={badge}><Receipt size={20} /></span> Request a project quotation</Link></li>
              <li><Link to="/book" className={shortcut}><span className={badge}><CalendarDays size={20} /></span> Book a meeting</Link></li>
              {wa && <li><a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click")} className={shortcut}><span className="w-11 h-11 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0"><WhatsAppIcon size={22} /></span> Message us on WhatsApp</a></li>}
              <li className={shortcut}><span className={badge}><Mail size={20} /></span> <a href={`mailto:${site.contactEmail}`} className="break-all">{site.contactEmail}</a></li>
              <li className={shortcut}><span className={badge}><Clock size={20} /></span> {site.contactReply}</li>
            </ul>
            <SocialLinks />
          </div>
        </div>
      </section>
    </>
  );
}
