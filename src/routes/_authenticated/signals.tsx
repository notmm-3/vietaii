import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { toast } from "sonner";
import { Check, Zap, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/signals")({
  head: () => ({ meta: [
    { title: "Premium Signals — VIET AI" },
    { name: "description", content: "Subscribe to expert trading signals delivered in real time." },
    { property: "og:title", content: "Premium Signals — VIET AI" },
    { property: "og:description", content: "Real-time expert trading signals." },
  ]}),
  component: Page,
});

function Page() {
  const allSignals = useStore((s) => s.signals);
  const user = useStore((s) => s.currentUser())!;
  const allSubs = useStore((s) => s.signalSubs);
  const subscribe = useStore((s) => s.subscribeSignal);
  const unsub = useStore((s) => s.unsubSignal);
  const signals = allSignals.filter((x) => x.active);
  const subs = allSubs.filter((x) => x.userId === user.id && x.active);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary"><Zap className="h-3 w-3" /> PREMIUM SIGNALS</div>
        <h1 className="mt-3 font-[Space_Grotesk] text-3xl font-bold md:text-4xl">Trade with <span className="gradient-text">Expert Insights</span></h1>
        <p className="mt-2 text-sm text-muted-foreground">Monthly subscriptions to institutional-grade trading signals.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {signals.map((s) => {
          const isSubbed = subs.some((x) => x.signalId === s.id);
          const subId = subs.find((x) => x.signalId === s.id)?.id;
          return (
            <Card key={s.id} className="glass-card relative flex flex-col p-6">
              {isSubbed && <Badge className="absolute right-4 top-4 bg-success/20 text-success">Active</Badge>}
              <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary"><TrendingUp className="h-6 w-6 text-primary-foreground" /></div>
              <div className="mt-4 font-[Space_Grotesk] text-xl font-bold">{s.name}</div>
              <div className="mt-1 text-xs text-muted-foreground">Success rate: <span className="text-success font-semibold">{s.successRate}%</span></div>
              <div className="mt-4">
                <span className="font-[Space_Grotesk] text-3xl font-bold gradient-text">{fmtUsd(s.price, 0)}</span>
                <span className="text-sm text-muted-foreground">/month</span>
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {s.features.map((f) => <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> {f}</li>)}
              </ul>
              <div className="mt-auto pt-4">
                {isSubbed ? (
                  <Button variant="outline" className="w-full" onClick={() => { unsub(subId!); toast.success("Unsubscribed"); }}>Cancel Subscription</Button>
                ) : (
                  <Button className="w-full gradient-primary text-primary-foreground" onClick={() => { const r = subscribe(s.id); if (!r.ok) toast.error(r.error!); else toast.success(`Subscribed to ${s.name}`); }}>Subscribe Now</Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}