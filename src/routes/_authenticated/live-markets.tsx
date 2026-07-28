import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TradingViewChart } from "@/components/tradingview";
import { useCryptoPrices, fmtUsd } from "@/lib/prices";
import { useState } from "react";
import { Button } from "@/components/ui/button";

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
  { id: "bitcoin", label: "BTC/USDT", tv: "BINANCE:BTCUSDT" },
  { id: "ethereum", label: "ETH/USDT", tv: "BINANCE:ETHUSDT" },
  { id: "solana", label: "SOL/USDT", tv: "BINANCE:SOLUSDT" },
  { id: "binancecoin", label: "BNB/USDT", tv: "BINANCE:BNBUSDT" },
];

function Page() {
  const prices = useCryptoPrices();
  const [sel, setSel] = useState(pairs[0]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Live Markets</h1>
        <p className="text-sm text-muted-foreground">Real-time prices across major crypto pairs.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        {pairs.map((p) => {
          const pr = prices[p.id as keyof typeof prices];
          const up = (pr?.change24h ?? 0) >= 0;
          return (
            <button key={p.id} onClick={() => setSel(p)} className={`text-left rounded-xl border p-4 transition ${sel.id === p.id ? "border-primary bg-primary/5" : "border-border/60 bg-card/40"}`}>
              <div className="text-xs text-muted-foreground">{p.label}</div>
              <div className="mt-1 font-[Space_Grotesk] text-lg font-bold">{fmtUsd(pr?.price ?? 0)}</div>
              <Badge variant="outline" className={up ? "text-success" : "text-destructive"}>{up ? "+" : ""}{pr?.change24h.toFixed(2)}%</Badge>
            </button>
          );
        })}
      </div>
      <Card className="glass-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/40 p-4">
          <div className="font-semibold">{sel.label}</div>
          <Button size="sm" className="gradient-primary text-primary-foreground">Trade Now</Button>
        </div>
        <div className="h-[520px]"><TradingViewChart symbol={sel.tv} /></div>
      </Card>
    </div>
  );
}