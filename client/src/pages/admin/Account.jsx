import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { KeyRound } from "lucide-react";
import api, { errMsg } from "../../services/api";

// Admin changes their own name, login email and password
export default function Account() {
  const [form, setForm] = useState({ name: "", email: "", currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/auth/me").then((r) => setForm((f) => ({ ...f, name: r.data.name || "", email: r.data.email || "" }))).catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = { currentPassword: form.currentPassword, name: form.name, email: form.email };
      if (form.newPassword) payload.newPassword = form.newPassword;
      const { data } = await api.put("/auth/account", payload);
      toast.success(data.message);
      setForm((f) => ({ ...f, currentPassword: "", newPassword: "" }));
    } catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <form onSubmit={save} className="max-w-xl bg-surface rounded-2xl border border-slate-200 shadow-soft p-6 space-y-4">
      <h2 className="font-bold text-lg flex items-center gap-2">
        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand to-violet text-white flex items-center justify-center"><KeyRound size={16} /></span> Admin account
      </h2>
      <div><label htmlFor="acc-name" className="block text-xs font-semibold text-slate-500 mb-1">Name</label><input id="acc-name" className="field" value={form.name} onChange={set("name")} /></div>
      <div><label htmlFor="acc-email" className="block text-xs font-semibold text-slate-500 mb-1">Login email</label><input id="acc-email" type="email" className="field" value={form.email} onChange={set("email")} required /></div>
      <div><label htmlFor="acc-new" className="block text-xs font-semibold text-slate-500 mb-1">New password (leave empty to keep the current one)</label><input id="acc-new" type="password" autoComplete="new-password" minLength={8} className="field" value={form.newPassword} onChange={set("newPassword")} /></div>
      <div><label htmlFor="acc-cur" className="block text-xs font-semibold text-slate-500 mb-1">Current password (required to save) *</label><input id="acc-cur" type="password" autoComplete="current-password" className="field" value={form.currentPassword} onChange={set("currentPassword")} required /></div>
      <button disabled={busy} className="btn-primary disabled:opacity-60">{busy ? "Saving..." : "Save account"}</button>
    </form>
  );
}
