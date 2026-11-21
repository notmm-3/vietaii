import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { toast } from "sonner";
import { PurchaseDialog } from "@/components/purchase-dialog";
import { Copy, X, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/copy-trading")({
  head: () => ({ meta: [{ title: "Copy Trading — VIET AI" }, { name: "description", content: "Copy verified expert traders." }, { property: "og:title", content: "Copy Trading — VIET AI" }, { property: "og:description", content: "Manage your copy trading positions and view trader profiles on VietAi." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: CopyTrading,
});

function CopyTrading() {
  const user = useStore((s) => s.currentUser())!;
  const allTraders = useStore((s) => s.traders);
  const allPositions = useStore((s) => s.copyPositions);
  const traders = allTraders.filter((t) => t.active);
  const positions = allPositions.filter((p) => p.userId === user.id);
  const active = positions.filter((p) => p.active);
  const invested = active.reduce((a, p) => a + p.invested, 0);
  const value = active.reduce((a, p) => a + p.currentValue, 0);
  const pnl = value - invested;
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold md:text-3xl">Copy Trading Dashboard</h1><p className="text-sm text-muted-foreground">Manage your copy trading portfolio and track performance</p></div>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Active Copies" value={String(active.length)} />
        <Stat label="Total Invested" value={fmtUsd(invested)} />
        <Stat label="Current Value" value={fmtUsd(value)} />
        <Stat label="P&L" value={`${pnl >= 0 ? "+" : ""}${fmtUsd(pnl)}`} tone={pnl >= 0 ? "success" : "destructive"} />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {traders.map((t) => <TraderCard key={t.id} trader={t} position={active.find((p) => p.traderId === t.id)} />)}
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "success" | "destructive" }) {
  return <Card className="glass-card p-5"><div className="text-xs text-muted-foreground">{label}</div><div className={`mt-1 text-2xl font-bold ${tone === "success" ? "text-success" : tone === "destructive" ? "text-destructive" : ""}`}>{value}</div></Card>;
}

function TraderCard({ trader, position }: { trader: any; position?: any }) {
  const [amt, setAmt] = useState(500);
  const [open, setOpen] = useState(false);
  return (
    <Card className="glass-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full gradient-primary text-primary-foreground text-xs font-bold">{trader.name.split(" ").map((x: string) => x[0]).join("").slice(0,2)}</div>
          <div><div className="text-sm font-semibold">{trader.name}</div><div className="text-[10px] uppercase text-muted-foreground">{trader.strategy}</div></div>
        </div>
        <Badge className="bg-success/20 text-success">+{trader.roi.toFixed(1)}% ROI</Badge>
      </div>
      {trader.description && <p className="mb-2 text-xs text-muted-foreground">{trader.description}</p>}
      <div className="space-y-1 text-xs">
        {trader.minInvestment != null && <div className="flex justify-between"><span className="text-muted-foreground">Min. investment</span><span>{fmtUsd(trader.minInvestment)}</span></div>}
        <div className="flex justify-between"><span className="text-muted-foreground">Win rate</span><span>{trader.winRate}%</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Track record</span><span>{trader.months} months</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Followers</span><span className="flex items-center gap-1"><Users className="h-3 w-3 text-primary" />{(trader.followers ?? 2400 + trader.months * 137).toLocaleString()}</span></div>
        {position && <><div className="flex justify-between"><span className="text-muted-foreground">Invested</span><span>{fmtUsd(position.invested)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Value</span><span className="text-success">{fmtUsd(position.currentValue)}</span></div></>}
      </div>
      <div className="mt-3 flex gap-2">
        {position ? (
          <Button size="sm" variant="destructive" className="w-full" onClick={() => { useStore.getState().stopCopy(position.id); toast.success("Stopped copying"); }}><X className="mr-1 h-3 w-3" />Stop Copying</Button>
        ) : (
          <Button size="sm" className="w-full gradient-primary text-primary-foreground" onClick={() => setOpen(true)}><Copy className="mr-1 h-3 w-3" />Start Copying</Button>
        )}
      </div>
      <PurchaseDialog
        open={open}
        onOpenChange={setOpen}
        icon={<Copy className="h-5 w-5" />}
        title={`Copy ${trader.name}`}
        subtitle={`${trader.strategy} · ${trader.winRate}% win rate`}
        amountLabel="Copy Amount"
        amountSuffix="USD"
        amount={amt}
        onAmountChange={setAmt}
        note="Funds mirror the trader's positions proportionally. Stop anytime."
        rows={[
          { label: "Trader ROI", value: `+${trader.roi.toFixed(1)}%`, tone: "success" },
          { label: "Projected return", value: `+${fmtUsd((amt * trader.roi) / 100)}`, tone: "success" },
          { label: "Track record", value: `${trader.months} months` },
          { label: "Performance fee", value: "10% of profit", tone: "warning" },
        ]}
        confirmLabel="Continue"
        onConfirm={() => {
          const r = useStore.getState().startCopy(trader.id, Number(amt));
          if (!r.ok) { toast.error(r.error!); return; }
          toast.success("Copying started");
          setOpen(false);
        }}
      />
    </Card>
  );
}