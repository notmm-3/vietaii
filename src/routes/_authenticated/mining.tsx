import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { toast } from "sonner";
import { Cpu, Zap, Server, Flame } from "lucide-react";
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
  const [units, setUnits] = useState<Record<string, string>>({});

  const contracts = allContracts.filter((c) => c.userId === user.id);
  const active = contracts.filter((c) => c.active);
  const totalMined = contracts.reduce((s, c) => s + c.mined, 0);
  const totalInvested = active.reduce((s, c) => s + c.invested, 0);

  const buy = (planId: string, price: number) => {
    const n = Number(units[planId] ?? "1");
    const res = startMining(planId, n);
    if (!res.ok) { toast.error(res.error!); return; }
    toast.success(`Started mining with ${n} unit(s) · ${fmtUsd(price * n)}`);
  };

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
        <h2 className="mb-3 font-[Space_Grotesk] text-xl font-bold">Mining Plans</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.filter((p) => p.active).map((p) => (
            <Card key={p.id} className="glass-card p-5 transition hover:border-primary/50">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-lg font-semibold">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.hashrate} · {p.coin}</div>
                </div>
                <Badge className="gradient-primary text-primary-foreground">{p.dailyRoi}% / day</Badge>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><div className="text-xs text-muted-foreground">Price / unit</div><div className="font-semibold">{fmtUsd(p.pricePerUnit)}</div></div>
                <div><div className="text-xs text-muted-foreground">Duration</div><div className="font-semibold">{p.durationDays} days</div></div>
              </div>
              <div className="mt-4 flex items-end gap-2">
                <div className="flex-1"><Label className="text-xs">Units</Label>
                  <Input type="number" min={1} value={units[p.id] ?? "1"} onChange={(e) => setUnits({ ...units, [p.id]: e.target.value })} />
                </div>
                <Button className="gradient-primary text-primary-foreground" onClick={() => buy(p.id, p.pricePerUnit)}>Start Mining</Button>
              </div>
            </Card>
          ))}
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