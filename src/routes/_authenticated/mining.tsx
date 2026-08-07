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
import { Cpu, Zap, Server, Flame, Users, Wrench, Gem } from "lucide-react";
import miningFarm from "@/assets/mining-farm.jpg";

export const Route = createFileRoute("/_authenticated/mining")({
  head: () => ({ meta: [
    { title: "Crypto Mining — VIET AI" },
    { name: "description", content: "Rent hashrate from the VIET AI mining farm and earn daily mining rewards on BTC, ETH, LTC and DOGE." },
    { property: "og:title", content: "Crypto Mining — VIET AI" },
    { property: "og:description", content: "Rent hashrate and earn daily mining rewards." },
  ]}),
  component: MiningPage,
});

function MiningPage() {
  const user = useStore((s) => s.currentUser())!;
  const plans = useStore((s) => s.miningPlans);
  const allContracts = useStore((s) => s.miningContracts);
  const startMining = useStore((s) => s.startMining);
  const stopMining = useStore((s) => s.stopMining);

  const contracts = allContracts.filter((c) => c.userId === user.id);
  const active = contracts.filter((c) => c.active);
  const totalMined = contracts.reduce((s, c) => s + c.mined, 0);
  const totalInvested = active.reduce((s, c) => s + c.invested, 0);

  const cryptoPlans = plans.filter((p) => p.active && p.kind !== "gold");
  const goldPlans = plans.filter((p) => p.active && p.kind === "gold");

  return (
    <div className="space-y-6">
      <Card className="glass-card relative overflow-hidden border-primary/30 p-0">
        <img src={miningFarm} alt="VIET AI crypto mining farm with rows of GPU rigs" width={1600} height={912} loading="lazy" className="h-48 w-full object-cover opacity-50 md:h-64" />
        <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-background via-background/80 to-transparent p-6 md:p-10">
          <Badge variant="outline" className="w-fit border-primary/40 bg-primary/10 text-primary">● Farm online</Badge>
          <h1 className="mt-3 font-[Space_Grotesk] text-2xl font-bold md:text-4xl">Cloud Crypto Mining</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground md:text-base">Rent hashrate from our green-powered data centers and earn mining rewards credited every few seconds.</p>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Active Contracts" value={String(active.length)} icon={Server} />
        <Stat label="Hashrate Invested" value={fmtUsd(totalInvested)} icon={Cpu} />
        <Stat label="Total Mined" value={fmtUsd(totalMined)} icon={Flame} tone="success" />
        <Stat label="Avg Daily ROI" value={`${(plans.reduce((s, p) => s + p.dailyRoi, 0) / Math.max(1, plans.length)).toFixed(2)}%`} icon={Zap} tone="warning" />
      </div>

      <div>
        <h2 className="mb-1 font-[Space_Grotesk] text-xl font-bold tracking-tight">Crypto Mining Plans</h2>
        <p className="mb-3 text-sm text-muted-foreground">Rent verified hashrate on our institutional rigs and earn compounding daily rewards.</p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cryptoPlans.map((p) => <PlanCard key={p.id} plan={p} onBuy={startMining} />)}
        </div>
      </div>

      <div>
        <h2 className="mb-1 flex items-center gap-2 font-[Space_Grotesk] text-xl font-bold tracking-tight">
          <Gem className="h-5 w-5 text-warning" /> Gold Mining
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">Own a share of licensed gold extraction sites and earn a fixed daily yield on refined bullion output.</p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goldPlans.map((p) => <PlanCard key={p.id} plan={p} onBuy={startMining} gold />)}
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-[Space_Grotesk] text-xl font-bold">My Mining Rigs</h2>
        <Card className="glass-card p-5">
          {contracts.length === 0 && <div className="py-8 text-center text-sm text-muted-foreground">No mining contracts yet. Pick a plan above to start.</div>}
          <div className="space-y-3">
            {contracts.map((c) => {
              const plan = plans.find((p) => p.id === c.planId);
              const days = (Date.now() - new Date(c.startedAt).getTime()) / 86400000;
              const pct = Math.min(100, (days / (plan?.durationDays ?? 30)) * 100);
              return (
                <div key={c.id} className="rounded-xl border border-border/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{plan?.name ?? "Rig"} · {c.units} unit(s)</div>
                      <div className="text-xs text-muted-foreground">{plan?.hashrate} · {plan?.coin} · started {new Date(c.startedAt).toLocaleDateString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">Mined</div>
                      <div className="font-semibold text-success">{fmtUsd(c.mined)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">Invested</div>
                      <div className="font-semibold">{fmtUsd(c.invested)}</div>
                    </div>
                    {c.active
                      ? <Button variant="outline" onClick={() => { stopMining(c.id); toast.success("Contract closed, funds returned"); }}>Stop & Collect</Button>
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

function Stat({ label, value, icon: Icon, tone = "primary" }: { label: string; value: string; icon: any; tone?: string }) {
  return (
    <Card className="glass-card p-4">
      <div className="flex items-center justify-between">
        <div className="text-xs text-muted-foreground">{label}</div>
        <Icon className={`h-4 w-4 text-${tone}`} />
      </div>
      <div className="mt-1 font-[Space_Grotesk] text-xl font-bold">{value}</div>
    </Card>
  );
}

function PlanCard({ plan: p, onBuy, gold }: { plan: MiningPlan; onBuy: (planId: string, units: number) => { ok: boolean; error?: string }; gold?: boolean }) {
  const [open, setOpen] = useState(false);
  const [units, setUnits] = useState(1);
  const total = p.pricePerUnit * Math.max(1, units || 1);
  const daily = (total * p.dailyRoi) / 100;
  return (
    <Card className={`glass-card p-5 transition hover:border-primary/50 ${gold ? "border-warning/30" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-lg font-semibold tracking-tight">{p.name}</div>
          <div className="text-xs text-muted-foreground">{p.hashrate} · {p.coin}</div>
        </div>
        <Badge className={gold ? "bg-warning/20 text-warning" : "gradient-primary text-primary-foreground"}>{p.dailyRoi}% / day</Badge>
      </div>
      <div className="mt-3 space-y-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5"><Wrench className="h-3.5 w-3.5 text-primary" />{p.equipment ?? "Standard rig"}</div>
        <div className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-primary" /><span className="font-semibold text-foreground">{(p.users ?? 0).toLocaleString()}</span> miners on this plan</div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <div><div className="text-xs text-muted-foreground">Price / unit</div><div className="font-semibold">{fmtUsd(p.pricePerUnit, 0)}</div></div>
        <div><div className="text-xs text-muted-foreground">Daily</div><div className="font-semibold text-success">{fmtUsd((p.pricePerUnit * p.dailyRoi) / 100)}</div></div>
        <div><div className="text-xs text-muted-foreground">Duration</div><div className="font-semibold">{p.durationDays}d</div></div>
      </div>
      <Button className="mt-4 w-full gradient-primary text-primary-foreground" onClick={() => setOpen(true)}>Start Mining</Button>
      <PurchaseDialog
        open={open}
        onOpenChange={setOpen}
        icon={gold ? <Gem className="h-5 w-5" /> : <Cpu className="h-5 w-5" />}
        title={gold ? "Start Gold Mining" : "Start Mining"}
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
        confirmLabel="Confirm & Start"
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