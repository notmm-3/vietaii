import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { MessageCircle, X, Send, Bot } from "lucide-react";

type Msg = { id: number; from: "ai" | "me" | "agent"; text: string };

const STORAGE_KEY = "vietai-live-chat-v1";
const WELCOME: Msg = { id: 1, from: "ai", text: "Hi! I'm VIET AI Assistant 🤖 — ask me anything about your account, deposits, withdrawals or trading." };
const BUSY = "Thanks for your message — we've received it and it's being attended to. Our agents are busy right now, but you'll get a response here in this chat and by email as soon as an agent replies.";

type Saved = { chatId: string; msgs: Msg[]; name: string; email: string; seenReplies: string[] };

function load(): Saved | null {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? (JSON.parse(raw) as Saved) : null; } catch { return null; }
}
const newId = () => `chat_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/** Keyword hints; every answer ends with the "agents are busy" hand-off. */
function autoReply(input: string): string {
  const q = input.toLowerCase();
  const has = (...k: string[]) => k.some((w) => q.includes(w));
  let hint = "";
  if (has("deposit", "fund", "top up")) hint = "Tip: deposits are made from Wallet → Deposit — pick a coin and network and send to the address shown.";
  else if (has("withdraw", "payout", "cash out")) hint = "Tip: withdrawals are requested from Wallet → Withdraw and reviewed by our payments team.";
  else if (has("kyc", "verify", "verification")) hint = "Tip: verification is done under Verification in 4 short steps.";
  else if (has("loan", "borrow")) hint = "Tip: the Loans page shows the fee and payback amount before you confirm.";
  return hint ? `${BUSY}\n\n${hint}` : BUSY;
}

export function LiveChat() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const user = useStore((s) => s.currentUser());
  const send = useStore((s) => s.sendSupportMessage);
  const support = useStore((s) => s.supportMessages);
  const [state, setState] = useState<Saved>({ chatId: "", msgs: [WELCOME], name: "", email: "", seenReplies: [] });
  const [ready, setReady] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Restore the saved conversation after hydration.
  useEffect(() => {
    const saved = load();
    setState(saved ?? { chatId: newId(), msgs: [WELCOME], name: "", email: "", seenReplies: [] });
    setReady(true);
  }, []);

  useEffect(() => { if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }, [state, ready]);

  // Agent replies appear in the chat; closing by an agent clears it.
  useEffect(() => {
    if (!ready || !state.chatId) return;
    const mine = support.filter((m) => m.chatId === state.chatId);
    if (mine.length && mine.every((m) => m.status === "closed")) {
      setState({ chatId: newId(), msgs: [WELCOME], name: state.name, email: state.email, seenReplies: [] });
      return;
    }
    const fresh = mine.filter((m) => m.reply && !state.seenReplies.includes(m.id));
    if (fresh.length) {
      setState((s) => ({
        ...s,
        seenReplies: [...s.seenReplies, ...fresh.map((m) => m.id)],
        msgs: [...s.msgs, ...fresh.map((m, i) => ({ id: Date.now() + i, from: "agent" as const, text: m.reply! }))],
      }));
    }
  }, [support, ready, state.chatId, state.seenReplies, state.name, state.email]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [state.msgs, open]);

  const email = user?.email ?? state.email.trim();
  const name = user?.fullName ?? state.name.trim();
  const needsDetails = !user && (!name || !/^\S+@\S+\.\S+$/.test(email));

  const submit = () => {
    const value = text.trim();
    if (!value) return;
    if (needsDetails) return;
    const reply = autoReply(value);
    setState((s) => ({ ...s, msgs: [...s.msgs, { id: Date.now(), from: "me", text: value }] }));
    setText("");
    send({ subject: value.slice(0, 60), body: value, name, email, channel: "chat", aiReply: reply, chatId: state.chatId });
    setTimeout(() => setState((s) => ({ ...s, msgs: [...s.msgs, { id: Date.now() + 1, from: "ai", text: reply }] })), 550);
  };

  return (
    <>
      {open && (
        <Card className="fixed bottom-24 right-4 z-50 flex h-[460px] w-[min(92vw,360px)] flex-col overflow-hidden border-primary/30 shadow-2xl">
          <div className="flex items-center gap-2 border-b border-border/60 bg-muted/40 px-4 py-3">
            <Bot className="h-4 w-4 text-primary" />
            <div className="text-sm font-semibold">VIET AI Support</div>
            <Badge variant="outline" className="border-success/40 text-success">online</Badge>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="ml-auto text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {state.msgs.map((m) => (
              <div key={m.id} className={m.from === "me" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${m.from === "me" ? "gradient-primary text-primary-foreground" : m.from === "agent" ? "border border-primary/40 bg-primary/10 text-foreground" : "bg-muted text-foreground"}`}>
                  {m.from === "agent" && <div className="mb-1 text-[11px] font-semibold text-primary">Support agent</div>}
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          {!user && (
            <div className="grid grid-cols-2 gap-2 border-t border-border/60 px-3 py-2">
              <Input value={state.name} onChange={(e) => setState((s) => ({ ...s, name: e.target.value }))} placeholder="Your name" className="h-9" />
              <Input type="email" value={state.email} onChange={(e) => setState((s) => ({ ...s, email: e.target.value }))} placeholder="Your email" className="h-9" />
              {needsDetails && <div className="col-span-2 text-[11px] text-muted-foreground">Please enter your name and email so an agent can reply.</div>}
            </div>
          )}
          <div className="flex items-center gap-2 border-t border-border/60 p-3">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
              placeholder="Type your message…"
              className="h-9"
              disabled={needsDetails}
            />
            <Button size="icon" className="h-9 w-9 gradient-primary text-primary-foreground" onClick={submit} disabled={needsDetails} aria-label="Send message">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open live chat"
        className="fixed bottom-5 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-xl transition-transform hover:scale-105"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </>
  );
}
