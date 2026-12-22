import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, Download, Mail, Trash2 } from "lucide-react";
import Loader from "../../components/ui/Loader";
import { WhatsAppIcon } from "../../components/integrations/WhatsAppButton";
import api, { errMsg } from "../../services/api";

const types = { quote: "Quotation", inquiry: "Inquiry", chat: "Chatbot" };
const statuses = { new: "New", contacted: "Contacted", quoted: "Quoted", won: "Won", closed: "Closed" };
const details = [
  ["company", "Company"], ["phone", "Phone"], ["contactMethod", "Preferred contact"], ["subject", "Subject"],
  ["service", "Services"], ["projectType", "Project type"], ["features", "Features"], ["budget", "Budget"],
  ["timeline", "Timeline"], ["referenceUrl", "Reference website"],
];

function Enquiry({ lead, onSave, onRemove }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(lead.notes || "");
  const [quoteAmount, setQuote] = useState(lead.quoteAmount || "");
  const phone = (lead.phone || "").replace(/\D/g, "");
  const changed = notes !== (lead.notes || "") || quoteAmount !== (lead.quoteAmount || "");

  return (
    <li className="bg-surface rounded-2xl border border-slate-200 shadow-soft">
      <div className="p-4 flex flex-wrap items-center gap-3">
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex-1 min-w-[12rem] flex items-center gap-3 text-left">
          <ChevronDown size={18} className={`shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
          <span className="min-w-0">
            <span className="block font-semibold text-ink">{lead.name}</span>
            <span className="block text-xs text-slate-500 break-all">{lead.email}</span>
          </span>
        </button>
        <span className="text-xs font-semibold rounded-full bg-brand/10 text-brand px-3 py-1">{types[lead.type] || types.quote}</span>
        <span className="text-xs text-slate-500">{new Date(lead.createdAt).toLocaleString()}</span>
        <select value={lead.status} onChange={(e) => onSave(lead._id, { status: e.target.value })} aria-label={`Status for ${lead.name}`} className="border border-slate-200 bg-surface text-ink rounded-lg px-2 py-1 text-sm">
          {Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {open && (
        <div className="border-t border-slate-200 p-4 sm:p-5 space-y-4 text-sm">
          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
            {details.map(([k, label]) => {
              const value = Array.isArray(lead[k]) ? lead[k].join(", ") : lead[k];
              return value ? <div key={k}><dt className="text-slate-500">{label}</dt><dd className="text-ink break-words">{value}</dd></div> : null;
            })}
          </dl>
          <div><p className="text-slate-500">Message</p><p className="text-ink whitespace-pre-wrap break-words">{lead.message}</p></div>
          <div className="grid sm:grid-cols-3 gap-4">
            <label className="block"><span className="text-slate-500">Quoted amount</span><input value={quoteAmount} onChange={(e) => setQuote(e.target.value)} maxLength={100} className="field !py-2 mt-1" /></label>
            <label className="block sm:col-span-2"><span className="text-slate-500">Private notes</span><textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows="3" maxLength={5000} className="field !py-2 mt-1" /></label>
          </div>
          <div className="flex flex-wrap gap-3">
            <button disabled={!changed} onClick={() => onSave(lead._id, { notes, quoteAmount }, "Saved")} className="btn-primary !py-2 disabled:opacity-40">Save notes</button>
            <a href={`mailto:${lead.email}?subject=${encodeURIComponent("Your enquiry to Qubix")}`} className="btn-outline !py-2"><Mail size={15} /> Reply by email</a>
            {phone.length >= 8 && <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" title="Works when the number includes the country code" className="btn-outline !py-2"><WhatsAppIcon size={15} /> WhatsApp</a>}
            <button onClick={() => onRemove(lead)} className="btn-outline !py-2 hover:!text-red-600 hover:!border-red-600 sm:ml-auto"><Trash2 size={15} /> Delete</button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function Leads() {
  const [leads, setLeads] = useState(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      api.get("/leads", { params: { q, status, type } }).then((r) => setLeads(r.data)).catch((e) => toast.error(errMsg(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [q, status, type]);

  const save = async (id, changes, message) => {
    try {
      const { data } = await api.patch(`/leads/${id}`, changes);
      setLeads((ls) => ls.map((l) => (l._id === id ? data : l)));
      if (message) toast.success(message);
    } catch (e) { toast.error(errMsg(e)); }
  };

  const remove = async (lead) => {
    if (!window.confirm(`Delete the enquiry from ${lead.name} permanently?`)) return;
    try {
      await api.delete(`/leads/${lead._id}`);
      setLeads((ls) => ls.filter((l) => l._id !== lead._id));
    } catch (e) { toast.error(errMsg(e)); }
  };

  const exportCsv = () => {
    const cols = ["type", "name", "email", ...details.map(([k]) => k), "status", "quoteAmount", "notes", "message", "createdAt"];
    // A leading = + - @ would run as a formula in Excel, so prefix those cells with an apostrophe
    const cell = (v) => {
      const s = String(Array.isArray(v) ? v.join("; ") : v ?? "");
      return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
    };
    const csv = [cols.join(","), ...leads.map((l) => cols.map((c) => cell(l[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
    a.download = "qubix-enquiries.csv";
    a.click();
  };

  const filter = (label, value, set, options) => (
    <select value={value} onChange={(e) => set(e.target.value)} aria-label={label} className="field max-w-[12rem]">
      <option value="">{label}</option>{Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </select>
  );

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-5">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, message" aria-label="Search enquiries" className="field max-w-xs" />
        {filter("All types", type, setType, types)}
        {filter("All statuses", status, setStatus, statuses)}
        <button onClick={exportCsv} disabled={!leads?.length} className="btn-outline !py-2 disabled:opacity-40"><Download size={16} /> Export CSV</button>
      </div>
      {!leads ? <Loader /> : !leads.length ? (
        <p className="text-slate-500">{q || type || status ? "No enquiries match these filters." : "No enquiries yet. Website forms and chatbot requests appear here."}</p>
      ) : (
        <ul className="space-y-3">{leads.map((l) => <Enquiry key={l._id} lead={l} onSave={save} onRemove={remove} />)}</ul>
      )}
    </div>
  );
}
