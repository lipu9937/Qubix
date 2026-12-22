import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Send, X } from "lucide-react";
import api, { errMsg } from "../../services/api";
import { useSite } from "../../context/SiteContext";
import { whatsappLink, track } from "../../lib/integrations";

// Questions asked, in order, when the visitor wants a person to reply
const steps = {
  name: { ask: "Sure. What is your name?", check: (v) => (v.length >= 2 && v.length <= 100 ? "" : "Please enter your name.") },
  email: { ask: "Which email address should we reply to?", check: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "That email doesn't look right. Please check it.") },
  message: { ask: "What can we help you with?", check: (v) => (v.length >= 10 ? "" : "Please add a little more detail (10 characters or more).") },
};

export default function Chatbot() {
  const site = useSite();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(null); // null | name | email | message | confirm
  const [lead, setLead] = useState({});
  const [chips, setChips] = useState(["Services", "Pricing", "Timeline", "Book a meeting", "Leave my details"]);
  const end = useRef(null);
  const input = useRef(null);
  const wa = whatsappLink(site);

  const say = (from, body, extra = {}) => setMsgs((m) => [...m, { from, body, ...extra }]);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, open, busy]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggle = () => {
    if (!open && !msgs.length) { say("bot", site.chatbotGreeting); track("chat_open"); }
    setOpen(!open);
  };

  const startHandoff = () => { setLead({}); setStep("name"); say("bot", steps.name.ask); };

  const submitLead = async () => {
    setBusy(true);
    try {
      const { data } = await api.post("/leads", { ...lead, type: "chat", consent: true });
      say("bot", data.message);
      track("generate_lead", { form: "chatbot" });
      setStep(null);
    } catch (e) {
      say("bot", errMsg(e, "That didn't send. Press Send my details to try again."));
    } finally { setBusy(false); }
  };

  const send = async (raw) => {
    const value = raw.trim();
    if (!value || busy) return;
    setText("");
    say("me", value);

    if (value === "Cancel") { setStep(null); return say("bot", "No problem, nothing was sent. Ask me anything else."); }
    if (step === "confirm") return value === "Send my details" ? submitLead() : say("bot", "Press Send my details or Cancel below.");
    if (step) {
      const problem = steps[step].check(value);
      if (problem) return say("bot", problem);
      const next = { ...lead, [step]: value };
      setLead(next);
      const order = Object.keys(steps);
      const following = order[order.indexOf(step) + 1];
      if (following) { setStep(following); return say("bot", steps[following].ask); }
      setStep("confirm");
      return say("bot", `Please check:\n${next.name}\n${next.email}\n${next.message}\n\nBy sending, you agree to our privacy policy.`, { actions: [{ label: "Privacy policy", to: "/privacy" }] });
    }
    if (value === "Leave my details") return startHandoff();

    setBusy(true);
    try {
      const { data } = await api.post("/chat", { message: value });
      say("bot", data.reply, { actions: data.actions, handoff: data.offerHandoff });
      if (data.suggestions) setChips(data.suggestions);
    } catch (e) {
      say("bot", errMsg(e, "I can't reach the server right now. Please try again shortly."));
    } finally { setBusy(false); }
  };

  const shownChips = step === "confirm" ? ["Send my details", "Cancel"] : step ? ["Cancel"] : chips;

  return (
    <>
      {open && (
        <section role="dialog" aria-label="Chat with us" className="fixed z-[65] right-3 sm:right-5 bottom-[calc(9.5rem+var(--fab-offset,0px))] w-[calc(100vw-1.5rem)] max-w-sm h-[min(30rem,calc(100dvh-11rem-var(--fab-offset,0px)))] flex flex-col bg-surface border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
          <header className="flex items-center justify-between gap-3 px-4 py-3 bg-night text-white">
            <div><p className="font-heading font-bold">Qubix assistant</p><p className="text-xs text-night-fg">Automated answers. The team replies by email.</p></div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="p-1 rounded hover:bg-white/10"><X size={18} /></button>
          </header>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === "me" ? "flex justify-end" : ""}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line break-words ${m.from === "me" ? "bg-brand text-white" : "bg-soft text-ink"}`}>
                  {m.body}
                  {(m.actions?.length || m.handoff) && (
                    <span className="flex flex-wrap gap-2 mt-2">
                      {m.actions?.map((a) => <Link key={a.to} to={a.to} onClick={() => setOpen(false)} className="text-brand font-semibold underline">{a.label}</Link>)}
                      {m.handoff && <button onClick={startHandoff} disabled={!!step} className="text-brand font-semibold underline">Leave my details</button>}
                      {m.handoff && wa && <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click")} className="text-brand font-semibold underline">WhatsApp us</a>}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {busy && <p className="text-slate-500">Typing...</p>}
            <div ref={end} />
          </div>

          <div className="px-3 pt-2 flex gap-2 overflow-x-auto">
            {shownChips.map((c) => <button key={c} onClick={() => send(c)} disabled={busy} className="whitespace-nowrap text-xs font-semibold rounded-full border border-slate-300 text-ink px-3 py-1.5 hover:border-brand hover:text-brand">{c}</button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="p-3 flex gap-2">
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Type your message" aria-label="Your message" className="field !py-2 text-sm" />
            <button disabled={busy || !text.trim()} aria-label="Send message" className="btn-primary !px-3 !py-2 disabled:opacity-50"><Send size={16} /></button>
          </form>
        </section>
      )}
      <button onClick={toggle} aria-label={open ? "Close chat" : "Open chat"} aria-expanded={open}
        className="fixed bottom-[calc(1.25rem+var(--fab-offset,0px))] right-5 z-40 w-12 h-12 rounded-full bg-gradient-to-br from-brand to-violet text-white shadow-glow flex items-center justify-center transition hover:-translate-y-0.5">
        {open ? <X size={22} /> : <MessageSquare size={22} />}
      </button>
    </>
  );
}
