import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";

export const Route = createFileRoute("/_authenticated/credit")({
  head: () => ({ meta: [
    { title: "Credit & Financing — VIET AI" },
    { name: "description", content: "Apply for a trading credit line with fast approval." },
    { property: "og:title", content: "Credit — VIET AI" },
    { property: "og:description", content: "Apply for trading credit on VIET AI." },
  ]}),
  component: Page,
});

function Page() {
  const [amt, setAmt] = useState(5000);
  const [term, setTerm] = useState(90);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Credit & Financing</h1>
        <p className="text-sm text-muted-foreground">Boost your trading capital with a flexible credit line.</p>
      </div>
      <Card className="glass-card p-6 max-w-2xl">
        <div className="flex items-center gap-3 pb-4"><div className="flex h-11 w-11 items-center justify-center rounded-xl gradient-primary"><CreditCard className="h-5 w-5 text-primary-foreground" /></div><div><div className="font-semibold">Apply for Credit</div><div className="text-xs text-muted-foreground">Fast approval within 24 hours</div></div></div>
        <div className="space-y-4">
          <div><Label>Amount (USD)</Label><Input type="number" value={amt} onChange={(e) => setAmt(Number(e.target.value))} /></div>
          <div><Label>Term (days)</Label><Input type="number" value={term} onChange={(e) => setTerm(Number(e.target.value))} /></div>
          <div className="rounded-lg bg-muted/30 p-3 text-sm"><div className="text-muted-foreground">Estimated APR</div><div className="font-semibold">4.5%</div></div>
          <Button className="w-full gradient-primary text-primary-foreground" onClick={() => toast.success("Credit application submitted for review")}>Submit Application</Button>
        </div>
      </Card>
      <Card className="glass-card p-6">
        <div className="mb-2 font-semibold">Credit History</div>
        <div className="py-8 text-center text-sm text-muted-foreground">No active credit lines</div>
      </Card>
    </div>
  );
}