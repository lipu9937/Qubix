import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Trash2, Pencil, Eye, EyeOff, ArrowUp, ArrowDown, Search, Plus, Copy } from "lucide-react";
import Loader from "../../components/ui/Loader";
import api, { errMsg } from "../../services/api";

/**
 * Generic admin screen: add, edit, delete, hide/show and reorder website cards.
 * fields: [{ name, label, type: "text"|"textarea"|"list"|"lines"|"pairs"|"number"|"checkbox"|"select", options?, keys?, required?, hint? }]
 *  - "list"  : typed as comma-separated text, saved as an array
 *  - "lines" : one item per line, saved as an array
 *  - "pairs" : one "Title | Detail" per line, saved as [{ [keys[0]]: Title, [keys[1]]: Detail }]
 * A field named "isActive" adds a quick show/hide button; a field named "order" adds up/down arrows.
 */
const toForm = (fields, item) => Object.fromEntries(fields.map((f) => {
  const v = item?.[f.name];
  if (f.type === "list") return [f.name, (v || []).join(", ")];
  if (f.type === "lines") return [f.name, (v || []).join("\n")];
  if (f.type === "pairs") return [f.name, (v || []).map((p) => `${p[f.keys[0]] ?? ""} | ${p[f.keys[1]] ?? ""}`).join("\n")];
  if (f.type === "checkbox") return [f.name, v ?? f.defaultChecked ?? false];
  if (f.type === "color") return [f.name, v || "#525AFF"];
  return [f.name, v ?? ""];
}));

export default function ResourceManager({ endpoint, noun, fields, titleOf, subOf, imageOf }) {
  const blank = useMemo(() => toForm(fields, null), [fields]);
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const hasOrder = fields.some((f) => f.name === "order");
  const hasActive = fields.some((f) => f.name === "isActive");

  const load = () => api.get(`${endpoint}/all/list`).then((r) => setItems(r.data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, [endpoint]);

  const edit = (item) => { setEditing(item._id); setForm(toForm(fields, item)); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const reset = () => { setEditing(null); setForm(blank); };
  const duplicate = (item) => { setEditing(null); setForm({ ...toForm(fields, item), ...(hasOrder ? { order: (items?.length || 0) + 1 } : {}) }); window.scrollTo({ top: 0, behavior: "smooth" }); toast(`Copied into the form. Change it and press Add ${noun}.`); };

  const buildPayload = () => {
    const payload = {};
    fields.forEach((f) => {
      const v = form[f.name];
      if (f.type === "list") payload[f.name] = String(v).split(",").map((x) => x.trim()).filter(Boolean);
      else if (f.type === "lines") payload[f.name] = String(v).split("\n").map((x) => x.trim()).filter(Boolean);
      else if (f.type === "pairs") payload[f.name] = String(v).split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
        const i = l.indexOf("|");
        return i < 0 ? { [f.keys[0]]: l, [f.keys[1]]: "" } : { [f.keys[0]]: l.slice(0, i).trim(), [f.keys[1]]: l.slice(i + 1).trim() };
      });
      else if (f.type === "number") payload[f.name] = v === "" ? 0 : Number(v) || 0;
      else payload[f.name] = v;
    });
    if (hasOrder && !editing && !payload.order) payload.order = (items?.length || 0) + 1;
    return payload;
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = buildPayload();
      editing ? await api.put(`${endpoint}/${editing}`, payload) : await api.post(endpoint, payload);
      toast.success(editing ? `${noun} updated` : `${noun} added`);
      reset();
      load();
    } catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${titleOf(item)}"? This removes it from the website.`)) return;
    try { await api.delete(`${endpoint}/${item._id}`); toast.success(`${noun} deleted`); if (editing === item._id) reset(); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  const toggle = async (item) => {
    try { await api.put(`${endpoint}/${item._id}`, { isActive: !item.isActive }); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  // Swap positions, then renumber 1..n so order values are always clean
  const move = async (index, dir) => {
    const next = [...items];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    setItems(next);
    try {
      await Promise.all(next.map((it, i) => (it.order === i + 1 ? null : api.put(`${endpoint}/${it._id}`, { order: i + 1 }))).filter(Boolean));
      load();
    } catch (e) { toast.error(errMsg(e)); load(); }
  };

  const input = (f) => {
    const common = { id: f.name, "aria-label": f.label, className: "field", value: form[f.name], required: f.required,
      onChange: (e) => setForm({ ...form, [f.name]: e.target.value }) };
    const label = <label htmlFor={f.name} className="block text-xs font-semibold text-slate-500 mb-1">{f.label}{f.required && " *"}</label>;
    const hint = f.hint && <p className="text-xs text-slate-400 mt-1">{f.hint}</p>;
    if (f.type === "checkbox") return (
      <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
        <input type="checkbox" className="w-4 h-4 accent-brand" checked={!!form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })} /> {f.label}
      </label>
    );
    let el;
    if (f.type === "textarea") el = <textarea rows="4" {...common} />;
    else if (f.type === "lines") el = <textarea rows="5" {...common} />;
    else if (f.type === "pairs") el = <textarea rows="5" {...common} placeholder={`${f.keys[0]} | ${f.keys[1]}`} />;
    else if (f.type === "select") el = <select {...common}><option value="">Choose...</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>;
    else if (f.type === "color") el = <input type="color" {...common} className="h-11 w-24 rounded-lg border border-slate-200 bg-surface p-1 cursor-pointer" />;
    else if (f.type === "list") el = <input {...common} placeholder="Item one, item two, item three" />;
    else el = <input type={f.type === "number" ? "number" : "text"} {...common} />;
    return <>{label}{el}{hint}</>;
  };

  const shown = (items || []).filter((it) => !q || `${titleOf(it)} ${subOf?.(it) || ""}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="grid xl:grid-cols-5 gap-8">
      <form onSubmit={submit} className="xl:col-span-2 bg-surface rounded-2xl border border-slate-200 shadow-soft p-6 space-y-4 self-start xl:sticky xl:top-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand to-violet text-white flex items-center justify-center">{editing ? <Pencil size={15} /> : <Plus size={16} />}</span>
            {editing ? `Edit ${noun}` : `Add ${noun}`}
          </h2>
          {editing && <span className="text-xs bg-amber-100 text-amber-700 rounded-full px-2.5 py-1 font-semibold">Editing</span>}
        </div>
        {fields.map((f) => <div key={f.name}>{input(f)}</div>)}
        <div className="flex gap-3 pt-1">
          <button disabled={busy} className="btn-primary disabled:opacity-60">{busy ? "Saving..." : editing ? "Save changes" : `Add ${noun}`}</button>
          {editing && <button type="button" onClick={reset} className="btn-outline">Cancel</button>}
        </div>
      </form>

      <div className="xl:col-span-3">
        {!items ? <Loader /> : (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${noun}s`} aria-label={`Search ${noun}s`} className="field !pl-9" />
              </div>
              <span className="text-sm text-slate-500 whitespace-nowrap">{items.length} total</span>
            </div>
            {!shown.length ? <p className="text-slate-500 bg-surface border border-dashed border-slate-300 rounded-2xl p-8 text-center">{items.length ? "No matches." : `Nothing here yet. Add your first ${noun} using the form.`}</p> : (
              <ul className="space-y-3">
                {shown.map((it) => {
                  const index = items.indexOf(it);
                  const img = imageOf?.(it);
                  const hidden = hasActive && it.isActive === false;
                  return (
                    <li key={it._id} className={`bg-surface rounded-2xl border p-4 flex items-center gap-3 transition ${editing === it._id ? "border-brand ring-2 ring-brand/20" : "border-slate-200 hover:border-brand/40"} ${hidden ? "opacity-60" : ""}`}>
                      {hasOrder && !q && (
                        <div className="flex flex-col text-slate-400">
                          <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up" className="hover:text-brand disabled:opacity-25"><ArrowUp size={15} /></button>
                          <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move down" className="hover:text-brand disabled:opacity-25"><ArrowDown size={15} /></button>
                        </div>
                      )}
                      {img && <img src={img} alt="" className="w-12 h-12 rounded-lg object-cover bg-soft shrink-0" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{titleOf(it) || "(untitled)"} {hidden && <span className="ml-1 text-[10px] uppercase tracking-wide bg-slate-200 text-slate-600 rounded-full px-2 py-0.5 align-middle">Hidden</span>}</p>
                        <p className="text-xs text-slate-500 truncate">{subOf?.(it)}</p>
                      </div>
                      {hasActive && <button type="button" onClick={() => toggle(it)} aria-label={hidden ? "Show on website" : "Hide from website"} title={hidden ? "Show on website" : "Hide from website"} className="text-slate-400 hover:text-brand">{hidden ? <EyeOff size={17} /> : <Eye size={17} />}</button>}
                      <button type="button" onClick={() => duplicate(it)} aria-label={`Duplicate ${titleOf(it)}`} title="Duplicate" className="text-slate-400 hover:text-brand"><Copy size={16} /></button>
                      <button type="button" onClick={() => edit(it)} aria-label={`Edit ${titleOf(it)}`} title="Edit" className="text-slate-400 hover:text-brand"><Pencil size={16} /></button>
                      <button type="button" onClick={() => remove(it)} aria-label={`Delete ${titleOf(it)}`} title="Delete" className="text-slate-400 hover:text-red-600"><Trash2 size={16} /></button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
