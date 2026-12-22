// Privacy policy and terms of service. These are starting templates that describe how THIS code
// handles data. Have them checked for your business and country, and update UPDATED when you edit.
import { Link } from "react-router-dom";
import PageHeader from "../components/ui/PageHeader";
import { useSite } from "../context/SiteContext";

const UPDATED = "22 December 2026";

function Page({ title, intro, sections }) {
  const site = useSite();
  return (
    <>
      <PageHeader title={title} subtitle={intro} />
      <article className="section">
        <div className="wrap max-w-3xl space-y-8">
          <p className="text-sm text-slate-500">Last updated: {UPDATED}</p>
          {sections.map(([heading, ...paras]) => (
            <section key={heading}>
              <h2 className="text-xl font-bold mb-2">{heading}</h2>
              {paras.map((p) => <p key={p} className="text-slate-600 mb-3">{p}</p>)}
            </section>
          ))}
          <section>
            <h2 className="text-xl font-bold mb-2">Contact</h2>
            <p className="text-slate-600">Questions or requests: <a className="text-brand underline break-all" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>, or use the <Link to="/contact" className="text-brand underline">contact page</Link>.</p>
          </section>
        </div>
      </article>
    </>
  );
}

export const Privacy = () => (
  <Page title="Privacy policy" intro="What we collect on this website, why, and the choices you have." sections={[
    ["Who we are", "Qubix is a freelance team that designs and builds websites, apps and brands. We decide how the information described here is used."],
    ["What you give us", "Enquiry, quotation and chatbot requests: your name, email, message and anything else you fill in, such as phone, company, budget, timeline or a reference link.", "Testimonials: your name, email, role, company, rating and feedback. Your email is never published. The rest appears only after we approve it, with your permission.", "Newsletter: your email address."],
    ["Why we use it", "To answer you, prepare quotations, deliver services, send the updates you asked for and protect the website from spam and abuse. We do not sell your information."],
    ["Cookies and browser storage", "Your browser stores your light or dark theme and your cookie choice. If you accept analytics, Google Analytics sets cookies to measure visits and actions such as sending a form. If you decline, it is not loaded. You can change your choice with Cookie settings in the footer."],
    ["Services from other companies", "Google (analytics, fonts and, if email alerts are enabled, Gmail), Calendly (meeting booking) and WhatsApp (messaging) process data under their own privacy policies. Our hosting and database providers store the data on our behalf and may be located outside your country."],
    ["How long we keep it", "Enquiries are kept while we are in contact with you and as long as needed for business and legal records. You can ask us to delete them sooner. Newsletter addresses are kept until you ask us to remove them."],
    ["Your rights", "You can ask to see, correct or delete your information, or withdraw consent. Depending on where you live, you may also complain to your data protection authority."],
    ["Security", "The website limits repeated requests, and only signed-in administrators can read enquiries. No method of storing or sending data is completely secure."],
    ["Changes", "If this policy changes, we will update this page and the date above."],
  ]} />
);

export const Terms = () => (
  <Page title="Terms of service" intro="The terms for using this website and asking for our services." sections={[
    ["Using this website", "Use the site lawfully. Do not try to disrupt it, access restricted areas, or submit false, abusive or automated messages."],
    ["Quotations and projects", "Sending a form, chatting or booking a meeting does not create a contract. Website prices and timelines are indicative. Work starts only after both sides agree a written quotation or agreement, which takes priority over these terms."],
    ["Payment and ownership", "Payment terms, deposits and cancellations are set out in the written agreement. Unless it says otherwise, ownership of the final deliverables passes to you once paid in full. Third-party and open-source components keep their own licences."],
    ["Website content", "The text, design and graphics of this site belong to Qubix or their respective owners and may not be copied for commercial use without permission."],
    ["Testimonials", "By submitting feedback you confirm it is your own honest experience and allow us to publish it. We may decline or remove any submission, and you can ask us to take yours down."],
    ["Other websites", "We link to services such as Calendly, WhatsApp and social networks. We are not responsible for their content or practices."],
    ["Liability", "The website is provided as is. To the extent the law allows, we are not liable for losses from using it or being unable to use it. Nothing here removes rights that cannot be removed by law."],
    ["Changes", "We may update these terms. The date above shows the latest version."],
  ]} />
);
