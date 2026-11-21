import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore, type Bot } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { toast } from "sonner";
import { PurchaseDialog } from "@/components/purchase-dialog";
import { Bot as BotIcon, Zap, Clock, ShieldCheck, Power, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/ai-bots")({
  head: () => ({ meta: [
    { title: "AI Trading Bots — VIET AI" },
    { name: "description", content: "Activate AI-driven trading bots and let them earn for you." },
    { property: "og:title", content: "AI Trading Bots — VIET AI" },
    { property: "og:description", content: "Activate AI-driven trading bots on VIET AI." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: Page,
});

function Page() {
  const allBots = useStore((s) => s.bots);
  const user = useStore((s) => s.currentUser())!;
  const allActivations = useStore((s) => s.botActivations);
  const activateBot = useStore((s) => s.activateBot);
  const deactivateBot = useStore((s) => s.deactivateBot);
  const bots = allBots.filter((b) => b.active);
  const activations = allActivations.filter((a) => a.userId === user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">AI Trading Bots</h1>
        <p className="text-sm text-muted-foreground">Deploy intelligent bots that trade 24/7 across global markets.</p>
      </div>

      {activations.filter((a) => a.active).length > 0 && (
        <Card className="glass-card p-4">
          <div className="mb-3 text-sm font-semibold">Active Bots</div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {activations.filter((a) => a.active).map((a) => {
              const bot = bots.find((b) => b.id === a.botId);
              return (
                <div key={a.id} className="rounded-xl border border-border/60 bg-card/40 p-4">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{bot?.name ?? "Bot"}</div>
                    <Badge className="bg-success/20 text-success">● Running</Badge>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <div><div className="text-muted-foreground">Invested</div><div className="font-medium">{fmtUsd(a.invested)}</div></div>
                    <div><div className="text-muted-foreground">Earnings</div><div className="font-medium text-success">+{fmtUsd(a.earnings)}</div></div>
                  </div>
                  <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => { deactivateBot(a.id); toast.success("Bot deactivated, funds returned"); }}>
                    <Power className="mr-1.5 h-3.5 w-3.5" /> Stop & Withdraw
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {bots.map((b) => <BotCard key={b.id} bot={b} onActivate={activateBot} />)}
      </div>
    </div>
  );
}

function BotCard({ bot, onActivate }: { bot: Bot; onActivate: (id: string, amt: number) => { ok: boolean; error?: string } }) {
  const [open, setOpen] = useState(false);
  const [amt, setAmt] = useState(bot.minInvestment);
  const riskColor = bot.risk === "low" ? "text-success" : bot.risk === "medium" ? "text-warning" : "text-destructive";
  return (
    <Card className="glass-card p-5 transition hover:border-primary/40">
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl gradient-primary">
          <BotIcon className="h-5 w-5 text-primary-foreground" />
        </div>
        <Badge variant="outline" className={`risk-flash ${riskColor}`}>{bot.risk.toUpperCase()}</Badge>
      </div>
      <div className="mt-3 font-[Space_Grotesk] text-lg font-bold tracking-tight">{bot.name}</div>
      <div className="text-sm leading-relaxed text-muted-foreground">{bot.description}</div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Users className="h-3.5 w-3.5 text-primary" />
        <span className="font-semibold text-foreground">{(bot.users ?? 0).toLocaleString()}</span> active investors
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-muted/30 p-2"><Zap className="mx-auto mb-1 h-3.5 w-3.5 text-primary" /><div className="text-muted-foreground">ROI</div><div className="font-bold text-success">{bot.roi}%</div></div>
        <div className="rounded-lg bg-muted/30 p-2"><Clock className="mx-auto mb-1 h-3.5 w-3.5 text-primary" /><div className="text-muted-foreground">Days</div><div className="font-bold">{bot.durationDays}</div></div>
        <div className="rounded-lg bg-muted/30 p-2"><ShieldCheck className="mx-auto mb-1 h-3.5 w-3.5 text-primary" /><div className="text-muted-foreground">Min</div><div className="font-bold">{fmtUsd(bot.minInvestment, 0)}</div></div>
      </div>
      <Button className="mt-4 w-full gradient-primary text-primary-foreground" onClick={() => setOpen(true)}>Activate Bot</Button>
      <PurchaseDialog
        open={open}
        onOpenChange={setOpen}
        icon={<BotIcon className="h-5 w-5" />}
        title={`Invest in ${bot.name}`}
        subtitle={`${bot.risk.toUpperCase()} risk · ${bot.roi}% ROI in ${bot.durationDays} days`}
        amountLabel="Investment Amount"
        amountSuffix="USD"
        amount={amt}
        onAmountChange={setAmt}
        note={`Minimum investment ${fmtUsd(bot.minInvestment, 0)}`}
        rows={[
          { label: "Projected profit", value: `+${fmtUsd((amt * bot.roi) / 100)}`, tone: "success" },
          { label: "Total at maturity", value: fmtUsd(amt + (amt * bot.roi) / 100) },
          { label: "Contract duration", value: `${bot.durationDays} days` },
          { label: "Risk level", value: bot.risk.toUpperCase(), tone: bot.risk === "low" ? "success" : "warning" },
        ]}
        confirmLabel="Continue"
        onConfirm={() => {
          const r = onActivate(bot.id, amt);
          if (!r.ok) toast.error(r.error!); else { toast.success(`${bot.name} activated`); setOpen(false); }
        }}
      />
    </Card>
  );
}