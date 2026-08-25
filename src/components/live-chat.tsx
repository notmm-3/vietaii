import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { MessageCircle, X, Send, Bot } from "lucide-react";

type Msg = { id: number; from: "ai" | "me"; text: string };

/** Simple on-device auto-responder — keyword routed, always with a human hand-off. */
function autoReply(input: string): string {
  const q = input.toLowerCase();
  const has = (...k: string[]) => k.some((w) => q.includes(w));

  if (has("hi", "hello", "hey", "good morning", "good evening")) return "Hi there! I'm VIET AI Assistant. Ask me about deposits, withdrawals, KYC, bots, mining, loans or trading.";
  if (has("deposit", "fund", "top up")) return "To deposit: open Wallet → Deposit, pick a coin and network, then send to the address shown (a QR code is generated for you). Funds credit after network confirmations.";
  if (has("withdraw", "payout", "cash out")) return "Go to Wallet → Withdraw, choose your method (Bank, Crypto, Skrill, Western Union or PayPal). For crypto you pick the coin and network from the list. Requests are reviewed by our payments team.";
  if (has("kyc", "verify", "verification", "document")) return "Verification takes 4 short steps under Verification: your details, address, document type, and a live selfie. Most accounts are approved automatically.";
  if (has("bot", "ai bot")) return "AI Bots are on the AI Bots page. Pick a bot, enter your investment amount and confirm at checkout — the bot starts trading instantly.";
  if (has("copy", "trader")) return "Copy Trading lets you mirror a verified trader. Open Copy Trading, review ROI and win rate, then start copying with any amount above the minimum.";
  if (has("signal")) return "Premium Signals are monthly subscriptions with entry, target and stop levels delivered in-app. See the Premium Signals page for plans and success rates.";
  if (has("mining", "gold", "miner")) return "We run two programmes: Mining (cloud hashrate contracts) and Gold Mining (fixed daily USD earnings). Both pay out automatically to your balance.";
  if (has("loan", "credit", "borrow")) return "Loans are on the Loans page. You'll see the processing fee and the exact payback amount before you confirm; the fee is settled to the wallet address we show you.";
  if (has("spin", "prize", "win")) return "Spin & Win gives you free daily spins. Prizes are credited instantly, and item prizes are shipped after verification.";
  if (has("fee", "charge")) return "Fees depend on the action: internal transfers have a small percentage + flat fee shown before you send, and loans show their processing fee up front. There are no hidden charges.";
  if (has("price", "market", "chart", "trade")) return "Live Markets has realtime prices and a full TradingView chart. Select any pair and the chart plus the trade panel update to that pair instantly.";
  if (has("password", "login", "sign in", "2fa")) return "You can reset your password from the sign-in screen, and enable 2FA in Profile → Security.";
  if (has("human", "agent", "support", "help")) return "I've logged this for our support team — an agent will reply to your email shortly. You can also open a ticket at Support.";
  return "Thanks for reaching out! I've passed this to our support team and an agent will email you shortly. Meanwhile, you can ask me about deposits, withdrawals, KYC, bots, mining, loans or trading.";
}

export function LiveChat() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const user = useStore((s) => s.currentUser());
  const send = useStore((s) => s.sendSupportMessage);
  const [guestEmail, setGuestEmail] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 1, from: "ai", text: "Hi! I'm VIET AI Assistant 🤖 — ask me anything about your account, deposits, withdrawals or trading. A human agent sees every message too." },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, open]);

  const submit = () => {
    const value = text.trim();
    if (!value) return;
    const email = user?.email ?? guestEmail.trim();
    setMsgs((m) => [...m, { id: Date.now(), from: "me", text: value }]);
    setText("");
    const reply = email
      ? autoReply(value)
      : "Before we continue, please add your email above so an agent can follow up with you.";
    if (email) {
      send({ subject: value.slice(0, 60), body: value, name: user?.fullName ?? "Live chat visitor", email, channel: "chat", aiReply: reply });
    }
    setTimeout(() => setMsgs((m) => [...m, { id: Date.now() + 1, from: "ai", text: reply }]), 550);
  };

  return (
    <>
      {open && (
        <Card className="fixed bottom-24 right-4 z-50 flex h-[440px] w-[min(92vw,360px)] flex-col overflow-hidden border-primary/30 shadow-2xl">
          <div className="flex items-center gap-2 border-b border-border/60 bg-muted/40 px-4 py-3">
            <Bot className="h-4 w-4 text-primary" />
            <div className="text-sm font-semibold">VIET AI Assistant</div>
            <Badge variant="outline" className="border-success/40 text-success">online</Badge>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="ml-auto text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.map((m) => (
              <div key={m.id} className={m.from === "me" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.from === "me" ? "gradient-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          {!user && (
            <div className="border-t border-border/60 px-3 py-2">
              <Input type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} placeholder="Your email so we can reply" className="h-9" />
            </div>
          )}
          <div className="flex items-center gap-2 border-t border-border/60 p-3">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
              placeholder="Type your message…"
              className="h-9"
            />
            <Button size="icon" className="h-9 w-9 gradient-primary text-primary-foreground" onClick={submit} aria-label="Send message">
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
