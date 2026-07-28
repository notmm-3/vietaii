import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/investment-plans")({
  head: () => ({ meta: [
    { title: "Investment Plans — VIET AI" },
    { name: "description", content: "Choose from curated investment plans built for every risk profile." },
    { property: "og:title", content: "Investment Plans — VIET AI" },
    { property: "og:description", content: "Choose an investment plan." },
  ]}),
  component: Page,
});

const plans = [
  { name: "Starter", price: 100, roi: "8%", period: "30 days", features: ["Auto-diversification", "Basic signals", "Email support"], color: "border-border" },
  { name: "Pro", price: 1000, roi: "18%", period: "45 days", features: ["Everything in Starter", "Premium signals", "Priority support", "AI bot access"], color: "border-primary", popular: true },
  { name: "Elite", price: 10000, roi: "32%", period: "60 days", features: ["Everything in Pro", "Dedicated advisor", "Custom strategies", "Early access features"], color: "border-accent" },
];

function Page() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="font-[Space_Grotesk] text-3xl font-bold md:text-4xl">Investment <span className="gradient-text">Plans</span></h1>
        <p className="mt-2 text-sm text-muted-foreground">Diversified portfolios managed by our institutional team.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((p) => (
          <Card key={p.name} className={`glass-card relative p-6 ${p.popular ? "border-primary shadow-glow" : ""}`}>
            {p.popular && <Badge className="absolute right-4 top-4 gradient-primary text-primary-foreground">POPULAR</Badge>}
            <div className="font-[Space_Grotesk] text-xl font-bold">{p.name}</div>
            <div className="mt-4"><span className="font-[Space_Grotesk] text-4xl font-bold gradient-text">${p.price.toLocaleString()}</span><span className="text-muted-foreground text-sm">/ min</span></div>
            <div className="mt-1 text-sm text-success">Est. {p.roi} in {p.period}</div>
            <ul className="mt-5 space-y-2 text-sm">{p.features.map(f => <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> {f}</li>)}</ul>
            <Button asChild className="mt-6 w-full gradient-primary text-primary-foreground"><Link to="/wallet">Fund & Activate</Link></Button>
          </Card>
        ))}
      </div>
    </div>
  );
}