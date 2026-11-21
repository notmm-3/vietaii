import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useStore, type MiningPlan } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { toast } from "sonner";
import { PurchaseDialog } from "@/components/purchase-dialog";
import { Gem, Users, Wrench, Coins, Landmark, TrendingUp } from "lucide-react";
import goldMining from "@/assets/gold-mining.jpg";

export const Route = createFileRoute("/_authenticated/gold-mining")({
  head: () => ({ meta: [
    { title: "Gold Mining — VIET AI" },
    { name: "description", content: "Own a share of licensed gold extraction sites and earn a fixed daily yield on refined bullion output." },
    { property: "og:title", content: "Gold Mining — VIET AI" },
    { property: "og:description", content: "Invest in licensed gold extraction and earn daily bullion yield." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: GoldMiningPage,
});

function GoldMiningPage() {
  const user = useStore((s) => s.currentUser())!;
  const plans = useStore((s) => s.miningPlans);
  const allContracts = useStore((s) => s.miningContracts);
  const startMining = useStore((s) => s.startMining);
  const stopMining = useStore((s) => s.stopMining);

  const goldPlans = plans.filter((p) => p.active && p.kind === "gold");
  const goldIds = new Set(plans.filter((p) => p.kind === "gold").map((p) => p.id));
  const contracts = allContracts.filter((c) => c.userId === user.id && goldIds.has(c.planId));
  const active = contracts.filter((c) => c.active);
  const totalMined = contracts.reduce((s, c) => s + c.mined, 0);
  const totalInvested = active.reduce((s, c) => s + c.invested, 0);
  const avgDaily = goldPlans.length ? goldPlans.reduce((s, p) => s + p.dailyRoi, 0) / goldPlans.length : 0;

  return (
    <div className="space-y-6">
      <Card className="glass-card relative overflow-hidden border-warning/30 p-0">
        <img src={goldMining} alt="Refined gold bullion bars moving along a refinery conveyor" width={1600} height={912} loading="lazy" className="h-48 w-full object-cover opacity-60 md:h-64" />
        <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-background via-background/80 to-transparent p-6 md:p-10">
          <Badge variant="outline" className="w-fit border-warning/40 bg-warning/10 text-warning">● Refinery active</Badge>
          <h1 className="mt-3 font-[Space_Grotesk] text-2xl font-bold tracking-tight md:text-4xl">Gold Mining Investment</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground md:text-base">Take a direct stake in licensed extraction sites and refineries. Every unit is backed by physical bullion output, and your share of the daily yield is credited automatically.</p>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Active Stakes" value={String(active.length)} icon={Landmark} />
        <Stat label="Capital Deployed" value={fmtUsd(totalInvested)} icon={Coins} />
        <Stat label="Bullion Earned" value={fmtUsd(totalMined)} icon={Gem} />
        <Stat label="Avg Daily Yield" value={`${avgDaily.toFixed(2)}%`} icon={TrendingUp} />
      </div>

      <div>
        <h2 className="mb-1 font-[Space_Grotesk] text-xl font-bold tracking-tight">Gold Extraction Plans</h2>
        <p className="mb-3 text-sm text-muted-foreground">Each plan corresponds to a specific site and equipment tier. Daily earnings are set from audited refinery output and paid continuously for the length of the term.</p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goldPlans.map((p) => <GoldCard key={p.id} plan={p} onBuy={startMining} />)}
          {goldPlans.length === 0 && <Card className="glass-card p-6 text-sm text-muted-foreground">No gold plans are live right now. Please check back shortly.</Card>}
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-[Space_Grotesk] text-xl font-bold tracking-tight">My Gold Stakes</h2>
        <Card className="glass-card p-5">
          {contracts.length === 0 && <div className="py-8 text-center text-sm text-muted-foreground">No gold stakes yet. Choose an extraction plan above to begin.</div>}
          <div className="space-y-3">
            {contracts.map((c) => {
              const plan = plans.find((p) => p.id === c.planId);
              const days = (Date.now() - new Date(c.startedAt).getTime()) / 86400000;
              const pct = Math.min(100, (days / (plan?.durationDays ?? 30)) * 100);
              return (
                <div key={c.id} className="rounded-xl border border-border/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{plan?.name ?? "Gold stake"} · {c.units} unit(s)</div>
                      <div className="text-xs text-muted-foreground">{plan?.equipment} · {plan?.hashrate} · started {new Date(c.startedAt).toLocaleDateString()}</div>
                    </div>
                    <div className="text-right"><div className="text-xs text-muted-foreground">Earned</div><div className="font-semibold text-success">{fmtUsd(c.mined)}</div></div>
                    <div className="text-right"><div className="text-xs text-muted-foreground">Invested</div><div className="font-semibold">{fmtUsd(c.invested)}</div></div>
                    {c.active
                      ? <Button variant="outline" onClick={() => { stopMining(c.id); toast.success("Stake closed, capital and earnings returned"); }}>Stop & Collect</Button>
                      : <Badge variant="outline">Closed</Badge>}
                  </div>
                  <Progress value={pct} className="mt-3 h-1.5" />
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: string; icon: any }) {
  return (
    <Card className="glass-card p-4">
      <div className="flex items-center justify-between">
        <div className="text-xs text-muted-foreground">{label}</div>
        <Icon className="h-4 w-4 text-warning" />
      </div>
      <div className="mt-1 font-[Space_Grotesk] text-xl font-bold">{value}</div>
    </Card>
  );
}

function GoldCard({ plan: p, onBuy }: { plan: MiningPlan; onBuy: (planId: string, units: number) => { ok: boolean; error?: string } }) {
  const [open, setOpen] = useState(false);
  const [units, setUnits] = useState(1);
  const total = p.pricePerUnit * Math.max(1, units || 1);
  const daily = (total * p.dailyRoi) / 100;
  return (
    <Card className="glass-card border-warning/30 p-5 transition hover:border-warning/60">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-lg font-semibold tracking-tight">{p.name}</div>
          <div className="text-xs text-muted-foreground">{p.hashrate} refined output</div>
        </div>
        <Badge className="bg-warning/20 text-warning">{p.dailyRoi}% / day</Badge>
      </div>
      <div className="mt-3 space-y-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5"><Wrench className="h-3.5 w-3.5 text-warning" />{p.equipment ?? "Extraction line"}</div>
        <div className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-warning" /><span className="font-semibold text-foreground">{(p.users ?? 0).toLocaleString()}</span> investors on this site</div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <div><div className="text-xs text-muted-foreground">Price / unit</div><div className="font-semibold">{fmtUsd(p.pricePerUnit, 0)}</div></div>
        <div><div className="text-xs text-muted-foreground">Daily</div><div className="font-semibold text-success">{fmtUsd((p.pricePerUnit * p.dailyRoi) / 100)}</div></div>
        <div><div className="text-xs text-muted-foreground">Term</div><div className="font-semibold">{p.durationDays}d</div></div>
      </div>
      <Button className="mt-4 w-full gradient-primary text-primary-foreground" onClick={() => setOpen(true)}>Invest in Gold</Button>
      <PurchaseDialog
        open={open}
        onOpenChange={setOpen}
        icon={<Gem className="h-5 w-5" />}
        title="Start Gold Mining"
        subtitle={`${p.name} · ${p.equipment ?? p.hashrate}`}
        amountLabel="Number of Units"
        amountSuffix="units"
        amount={units}
        onAmountChange={setUnits}
        note={`Each unit costs ${fmtUsd(p.pricePerUnit, 0)} and runs for ${p.durationDays} days.`}
        rows={[
          { label: "Total cost", value: fmtUsd(total) },
          { label: "Daily earnings", value: `+${fmtUsd(daily)}`, tone: "success" },
          { label: "Projected total", value: `+${fmtUsd(daily * p.durationDays)}`, tone: "success" },
          { label: "Equipment", value: p.equipment ?? p.hashrate },
        ]}
        confirmLabel="Continue"
        onConfirm={() => {
          const res = onBuy(p.id, Math.max(1, Math.floor(units || 1)));
          if (!res.ok) { toast.error(res.error!); return; }
          toast.success(`${p.name} started · ${fmtUsd(total)}`);
          setOpen(false);
        }}
      />
    </Card>
  );
}