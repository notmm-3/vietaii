import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useStore, type Bot } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { toast } from "sonner";
import { Bot as BotIcon, Zap, Clock, ShieldCheck, Power } from "lucide-react";

export const Route = createFileRoute("/_authenticated/ai-bots")({
  head: () => ({ meta: [
    { title: "AI Trading Bots — VIET AI" },
    { name: "description", content: "Activate AI-driven trading bots and let them earn for you." },
    { property: "og:title", content: "AI Trading Bots — VIET AI" },
    { property: "og:description", content: "Activate AI-driven trading bots on VIET AI." },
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
        <Badge variant="outline" className={riskColor}>{bot.risk.toUpperCase()}</Badge>
      </div>
      <div className="mt-3 font-[Space_Grotesk] text-lg font-bold">{bot.name}</div>
      <div className="text-xs text-muted-foreground">{bot.description}</div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-muted/30 p-2"><Zap className="mx-auto mb-1 h-3.5 w-3.5 text-primary" /><div className="text-muted-foreground">ROI</div><div className="font-bold text-success">{bot.roi}%</div></div>
        <div className="rounded-lg bg-muted/30 p-2"><Clock className="mx-auto mb-1 h-3.5 w-3.5 text-primary" /><div className="text-muted-foreground">Days</div><div className="font-bold">{bot.durationDays}</div></div>
        <div className="rounded-lg bg-muted/30 p-2"><ShieldCheck className="mx-auto mb-1 h-3.5 w-3.5 text-primary" /><div className="text-muted-foreground">Min</div><div className="font-bold">{fmtUsd(bot.minInvestment, 0)}</div></div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button className="mt-4 w-full gradient-primary text-primary-foreground">Activate Bot</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Activate {bot.name}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Label>Investment Amount (USD)</Label>
            <Input type="number" min={bot.minInvestment} value={amt} onChange={(e) => setAmt(Number(e.target.value))} />
            <div className="text-xs text-muted-foreground">Estimated earnings: <span className="text-success font-medium">{fmtUsd(amt * bot.roi / 100)}</span> over {bot.durationDays} days</div>
            <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
              const r = onActivate(bot.id, amt);
              if (!r.ok) toast.error(r.error!); else { toast.success(`${bot.name} activated`); setOpen(false); }
            }}>Confirm Activation</Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}