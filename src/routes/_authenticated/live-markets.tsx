import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TradingViewChart } from "@/components/tradingview";
import { useLiveRates, fmtUsd } from "@/lib/prices";
import { COIN_RATES } from "@/lib/store";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/lib/store";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { getMyAutoTradeRule } from "@/lib/admin-control.functions";
import { TrendingUp, TrendingDown, Timer, Sparkles, ChevronDown, ChevronUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/live-markets")({
  head: () => ({ meta: [
    { title: "Live Markets — VIET AI" },
    { name: "description", content: "Real-time crypto prices and interactive charts." },
    { property: "og:title", content: "Live Markets — VIET AI" },
    { property: "og:description", content: "Live crypto market data." },
  ]}),
  component: Page,
});

type Pair = { id: string; label: string; tv: string };
const pairs: Pair[] = [
  { id: "BTC", label: "BTC/USDT", tv: "BINANCE:BTCUSDT" },
  { id: "ETH", label: "ETH/USDT", tv: "BINANCE:ETHUSDT" },
  { id: "SOL", label: "SOL/USDT", tv: "BINANCE:SOLUSDT" },
  { id: "BNB", label: "BNB/USDT", tv: "BINANCE:BNBUSDT" },
  { id: "XRP", label: "XRP/USDT", tv: "BINANCE:XRPUSDT" },
  { id: "ADA", label: "ADA/USDT", tv: "BINANCE:ADAUSDT" },
  { id: "DOGE", label: "DOGE/USDT", tv: "BINANCE:DOGEUSDT" },
  { id: "AVAX", label: "AVAX/USDT", tv: "BINANCE:AVAXUSDT" },
  { id: "LINK", label: "LINK/USDT", tv: "BINANCE:LINKUSDT" },
  { id: "DOT", label: "DOT/USDT", tv: "BINANCE:DOTUSDT" },
  { id: "MATIC", label: "MATIC/USDT", tv: "BINANCE:MATICUSDT" },
  { id: "LTC", label: "LTC/USDT", tv: "BINANCE:LTCUSDT" },
  { id: "TRX", label: "TRX/USDT", tv: "BINANCE:TRXUSDT" },
  { id: "TON", label: "TON/USDT", tv: "BINANCE:TONUSDT" },
  { id: "ATOM", label: "ATOM/USDT", tv: "BINANCE:ATOMUSDT" },
  { id: "SHIB", label: "SHIB/USDT", tv: "BINANCE:SHIBUSDT" },
];

function Page() {
  const prices = useLiveRates(COIN_RATES);
  const [sel, setSel] = useState(pairs[0]!);

  /** Keeps the order ticket on whatever market the chart is showing. */
  const syncFromChart = (tvSymbol: string) => {
    const clean = tvSymbol.toUpperCase();
    const base = (clean.includes(":") ? clean.split(":")[1]! : clean).replace(/\.P$/, "");
    if (!base) return;
    const known = pairs.find((p) => p.tv.toUpperCase() === clean || p.label.replace("/", "") === base);
    const quote = ["USDT", "USD", "USDC", "BTC", "ETH"].find((q) => base.endsWith(q)) ?? "";
    const coin = quote ? base.slice(0, -quote.length) : base;
    const next: Pair = known ?? {
      id: coin,
      label: quote ? `${coin}/${quote}` : coin,
      tv: clean.includes(":") ? clean : `BINANCE:${base}`,
    };
    if (!next.id) return;
    // never re-set the same market — that would remount the widget in a loop
    setSel((prev) => (prev.label === next.label ? prev : next));
  };
  const [showAll, setShowAll] = useState(false);
  const visiblePairs = showAll ? pairs : pairs.slice(0, 4);
  const user = useStore((s) => s.currentUser())!;
  const wallet = useStore((s) => s.wallets[user.id]);
  const allTrades = useStore((s) => s.trades);
  const placeTrade = useStore((s) => s.placeTrade);
  const closeTrade = useStore((s) => s.closeTrade);
  const [amount, setAmount] = useState("100");
  const [leverage, setLeverage] = useState("10");
  const [expiry, setExpiry] = useState("60");

  const mine = allTrades.filter((t) => t.userId === user.id);
  const running = mine.filter((t) => t.status === "open");
  const recent = mine.filter((t) => t.status !== "open").slice(0, 5);

  const fetchRule = useServerFn(getMyAutoTradeRule);
  const [autoBusy, setAutoBusy] = useState(false);
  const trade = (side: "buy" | "sell") => {
    const amt = Number(amount);
    if (!amt || amt < 10) { toast.error("Minimum amount is $10"); return; }
    const res = placeTrade(sel.label.replace("/", ""), side, amt, Number(leverage), Number(expiry));
    if (!res.ok) { toast.error(res.error!); return; }
    toast.success(`${side.toUpperCase()} ${sel.label} · ${fmtUsd(amt)} placed`);
  };
  const autoTrade = async () => {
    const amt = Number(amount);
    if (!amt || amt < 10) { toast.error("Minimum amount is $10"); return; }
    setAutoBusy(true);
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) { toast.error("Your session expired — please sign in again."); return; }
      const rule = await fetchRule();
      const side = Math.random() > 0.5 ? "buy" : "sell";
      const res = placeTrade(sel.label.replace("/", ""), side, amt, Number(leverage), Number(expiry), rule);
      if (!res.ok) { toast.error(res.error!); return; }
      toast.success(`AI opened ${side === "buy" ? "LONG" : "SHORT"} on ${sel.label} · ${fmtUsd(amt)}`);
    } catch { toast.error("Auto Trade AI is unavailable right now"); }
    finally { setAutoBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Live Markets</h1>
        <p className="text-sm text-muted-foreground">Real-time prices across major crypto pairs.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        {visiblePairs.map((p) => {
          const pr = prices[p.id];
          const up = (pr?.change24h ?? 0) >= 0;
          return (
            <button key={p.id} onClick={() => setSel(p)} className={`text-left rounded-xl border p-4 transition ${sel.id === p.id ? "border-primary bg-primary/5" : "border-border/60 bg-card/40"}`}>
              <div className="text-xs text-muted-foreground">{p.label}</div>
              <div className="mt-1 font-[Space_Grotesk] text-lg font-bold">{fmtUsd(pr?.price ?? COIN_RATES[p.id] ?? 0, (pr?.price ?? 1) < 1 ? 4 : 2)}</div>
              <Badge variant="outline" className={up ? "text-success" : "text-destructive"}>{up ? "+" : ""}{(pr?.change24h ?? 0).toFixed(2)}%</Badge>
            </button>
          );
        })}
      </div>
      <Button variant="outline" className="w-full" onClick={() => setShowAll((v) => !v)}>
        {showAll ? <><ChevronUp className="mr-1 h-4 w-4" /> Show less markets</> : <><ChevronDown className="mr-1 h-4 w-4" /> Show more markets ({pairs.length - visiblePairs.length} more)</>}
      </Button>
      <Card className="glass-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/40 p-4">
          <div className="flex items-center gap-2">
            <div className="font-[Space_Grotesk] text-lg font-bold">{sel.label}</div>
            <Badge variant="outline">{fmtUsd(prices[sel.id]?.price ?? 0, (prices[sel.id]?.price ?? 1) < 1 ? 4 : 2)}</Badge>
          </div>
          <div className="text-sm text-muted-foreground">Balance: <span className="font-semibold text-foreground">{fmtUsd(wallet?.balance ?? 0)}</span></div>
        </div>
        <div className="h-[520px]"><TradingViewChart symbol={sel.tv} onSymbolChange={syncFromChart} /></div>
      </Card>

      <Card className="glass-card p-5">
        <div className="mb-4 font-semibold">Place a Trade — {sel.label}</div>
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6 md:items-end">
          <div><Label>Amount (USD)</Label><Input type="number" min={10} value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
          <div><Label>Leverage</Label>
            <Select value={leverage} onValueChange={setLeverage}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["1","5","10","25","50","100"].map((l) => <SelectItem key={l} value={l}>{l}x</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Expiration</Label>
            <Select value={expiry} onValueChange={setExpiry}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{[["30","30 seconds"],["60","1 minute"],["300","5 minutes"],["900","15 minutes"],["3600","1 hour"]].map(([v,l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Button onClick={() => trade("buy")} className="bg-success text-success-foreground hover:bg-success/90"><TrendingUp className="mr-1 h-4 w-4" />BUY / LONG</Button>
          <Button onClick={() => trade("sell")} className="bg-destructive text-destructive-foreground hover:bg-destructive/90"><TrendingDown className="mr-1 h-4 w-4" />SELL / SHORT</Button>
          <Button onClick={autoTrade} disabled={autoBusy} className="bg-primary text-primary-foreground hover:bg-primary/90"><Sparkles className="mr-1 h-4 w-4" />AUTO TRADE AI</Button>
        </div>
      </Card>

      <Card className="glass-card p-5">
        <div className="mb-3 flex items-center gap-2"><Timer className="h-4 w-4 text-primary" /><div className="font-semibold">Running Trades</div><Badge variant="outline">{running.length} open</Badge></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr><th className="pb-2 text-left">Market</th><th className="pb-2 text-right">Amount</th><th className="pb-2 text-right">Leverage</th><th className="pb-2 text-right">Expires</th><th className="pb-2 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {running.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-muted-foreground">No running trades. Place an order above.</td></tr>}
              {running.map((t) => (
                <tr key={t.id}>
                  <td className="py-3"><span className={t.side === "buy" ? "text-success" : "text-destructive"}>{t.side === "buy" ? "↑ LONG" : "↓ SHORT"}</span> {t.asset}</td>
                  <td className="py-3 text-right">{fmtUsd(t.amount)}</td>
                  <td className="py-3 text-right">{t.leverage}x</td>
                  <td className="py-3 text-right text-xs text-muted-foreground">{t.expiresAt ? new Date(t.expiresAt).toLocaleTimeString() : "—"}</td>
                  <td className="py-3 text-right"><Button size="sm" variant="outline" onClick={() => { closeTrade(t.id); toast.success("Position closed"); }}>Close</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {recent.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Recently settled</div>
            <div className="space-y-2">
              {recent.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg border border-border/40 px-3 py-2 text-sm">
                  <span>{t.asset} · {t.side.toUpperCase()} · {fmtUsd(t.amount)}</span>
                  <span className={t.pnl >= 0 ? "text-success" : "text-destructive"}>{t.pnl >= 0 ? "+" : ""}{fmtUsd(t.pnl)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}