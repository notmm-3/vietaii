import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Check, PieChart, Users } from "lucide-react";
import { useStore, type InvestmentPlan } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { PurchaseDialog } from "@/components/purchase-dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/investment-plans")({
  head: () => ({ meta: [
    { title: "Investment Plans — VIET AI" },
    { name: "description", content: "Fund a managed investment portfolio and watch profits accrue daily across every risk profile." },
    { property: "og:title", content: "Investment Plans — VIET AI" },
    { property: "og:description", content: "Managed portfolios with transparent daily returns." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: Page,
});

function Page() {
  const user = useStore((s) => s.currentUser())!;
  const plans = useStore((s) => s.investmentPlans);
  const allInvestments = useStore((s) => s.investments);
  const stopInvestment = useStore((s) => s.stopInvestment);
  const mine = allInvestments.filter((i) => i.userId === user.id);
  const activeCapital = mine.filter((i) => i.active).reduce((s, i) => s + i.amount, 0);
  const totalEarnings = mine.reduce((s, i) => s + i.earnings, 0);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="font-[Space_Grotesk] text-3xl font-bold tracking-tight md:text-4xl">Investment <span className="gradient-text">Plans</span></h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">Fund a professionally managed portfolio. Capital is allocated across crypto, equities and commodities, and profit accrues to your balance every day of the term.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass-card p-4"><div className="text-xs text-muted-foreground">Active Investments</div><div className="mt-1 font-[Space_Grotesk] text-xl font-bold">{mine.filter((i) => i.active).length}</div></Card>
        <Card className="glass-card p-4"><div className="text-xs text-muted-foreground">Capital Invested</div><div className="mt-1 font-[Space_Grotesk] text-xl font-bold">{fmtUsd(activeCapital)}</div></Card>
        <Card className="glass-card p-4"><div className="text-xs text-muted-foreground">Profit Accrued</div><div className="mt-1 font-[Space_Grotesk] text-xl font-bold text-success">{fmtUsd(totalEarnings)}</div></Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {plans.filter((p) => p.active).map((p) => <PlanCard key={p.id} plan={p} />)}
      </div>

      <div>
        <h2 className="mb-3 font-[Space_Grotesk] text-xl font-bold tracking-tight">My Investments</h2>
        <Card className="glass-card p-5">
          {mine.length === 0 && <div className="py-8 text-center text-sm text-muted-foreground">You have no investments yet. Choose a portfolio above to get started.</div>}
          <div className="space-y-3">
            {mine.map((iv) => {
              const plan = plans.find((p) => p.id === iv.planId);
              const days = (Date.now() - new Date(iv.startedAt).getTime()) / 86400000;
              const pct = Math.min(100, (days / (plan?.durationDays ?? 30)) * 100);
              return (
                <div key={iv.id} className="rounded-xl border border-border/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{plan?.name ?? "Portfolio"}</div>
                      <div className="text-xs text-muted-foreground">Started {new Date(iv.startedAt).toLocaleDateString()} · {plan?.durationDays ?? 30}-day term</div>
                    </div>
                    <div className="text-right"><div className="text-xs text-muted-foreground">Invested</div><div className="font-semibold">{fmtUsd(iv.amount)}</div></div>
                    <div className="text-right"><div className="text-xs text-muted-foreground">Profit</div><div className="font-semibold text-success">{fmtUsd(iv.earnings)}</div></div>
                    {iv.active
                      ? <Button variant="outline" onClick={() => { stopInvestment(iv.id); toast.success("Investment closed, capital and profit returned"); }}>Withdraw</Button>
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

function PlanCard({ plan: p }: { plan: InvestmentPlan }) {
  const investFn = useStore((s) => s.invest);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(p.minAmount);
  const profit = (amount * p.roi) / 100;
  return (
    <Card className={`glass-card relative p-6 ${p.popular ? "border-primary shadow-glow" : ""}`}>
      {p.popular && <Badge className="absolute right-4 top-4 gradient-primary text-primary-foreground">POPULAR</Badge>}
      <div className="font-[Space_Grotesk] text-xl font-bold tracking-tight">{p.name}</div>
      <div className="mt-4"><span className="font-[Space_Grotesk] text-4xl font-bold gradient-text">${p.minAmount.toLocaleString()}</span><span className="text-sm text-muted-foreground"> minimum</span></div>
      <div className="mt-1 text-sm text-success">Projected {p.roi}% over {p.durationDays} days</div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><Users className="h-3.5 w-3.5 text-primary" /><span className="font-semibold text-foreground">{(p.investors ?? 0).toLocaleString()}</span> investors funded</div>
      <ul className="mt-5 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-success" /> {f}</li>)}</ul>
      <Button className="mt-6 w-full gradient-primary text-primary-foreground" onClick={() => setOpen(true)}>Fund & Activate</Button>
      <PurchaseDialog
        open={open}
        onOpenChange={setOpen}
        icon={<PieChart className="h-5 w-5" />}
        title="Fund Investment"
        subtitle={`${p.name} · ${p.durationDays}-day term`}
        amountLabel="Investment Amount"
        amountSuffix="USD"
        amount={amount}
        onAmountChange={setAmount}
        note={`Between ${fmtUsd(p.minAmount, 0)} and ${fmtUsd(p.maxAmount, 0)}.`}
        rows={[
          { label: "Term", value: `${p.durationDays} days` },
          { label: "Projected profit", value: `+${fmtUsd(profit)}`, tone: "success" },
          { label: "Daily accrual", value: `+${fmtUsd(profit / p.durationDays)}`, tone: "success" },
          { label: "Total at maturity", value: fmtUsd(amount + profit) },
        ]}
        confirmLabel="Continue"
        onConfirm={() => {
          const res = investFn(p.id, Math.max(0, amount));
          if (!res.ok) { toast.error(res.error!); return; }
          toast.success(`${p.name} funded with ${fmtUsd(amount)}`);
          setOpen(false);
        }}
      />
    </Card>
  );
}