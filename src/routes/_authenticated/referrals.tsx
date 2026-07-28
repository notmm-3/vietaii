import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { toast } from "sonner";
import { Users, Copy } from "lucide-react";

export const Route = createFileRoute("/_authenticated/referrals")({
  head: () => ({ meta: [
    { title: "Referral Program — VIET AI" },
    { name: "description", content: "Earn 5% on referred trader activity." },
    { property: "og:title", content: "Referrals — VIET AI" },
    { property: "og:description", content: "Earn 5% on referrals." },
  ]}),
  component: Page,
});

function Page() {
  const user = useStore((s) => s.currentUser())!;
  const link = typeof window !== "undefined" ? `${window.location.origin}/?ref=${user.referralCode}` : `?ref=${user.referralCode}`;
  return (
    <div className="space-y-6">
      <div><h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Referral Program</h1><p className="text-sm text-muted-foreground">Earn 5% commission on every referred trader.</p></div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass-card p-5"><Users className="h-5 w-5 text-primary" /><div className="mt-2 text-xs text-muted-foreground">Total Referrals</div><div className="font-[Space_Grotesk] text-2xl font-bold">0</div></Card>
        <Card className="glass-card p-5"><div className="text-xs text-muted-foreground">Active Referrals</div><div className="mt-1 font-[Space_Grotesk] text-2xl font-bold">0</div></Card>
        <Card className="glass-card p-5"><div className="text-xs text-muted-foreground">Total Earned</div><div className="mt-1 font-[Space_Grotesk] text-2xl font-bold gradient-text">$0.00</div></Card>
      </div>
      <Card className="glass-card p-6">
        <div className="mb-3 font-semibold">Your Referral Link</div>
        <div className="flex flex-col gap-2 md:flex-row">
          <div className="flex-1 rounded-lg border border-border/60 bg-muted/30 p-3 font-mono text-sm break-all">{link}</div>
          <Button className="gradient-primary text-primary-foreground" onClick={() => { navigator.clipboard.writeText(link); toast.success("Link copied"); }}><Copy className="mr-1.5 h-4 w-4" /> Copy</Button>
        </div>
        <div className="mt-3 text-xs text-muted-foreground">Your code: <span className="font-mono font-semibold text-foreground">{user.referralCode}</span></div>
      </Card>
    </div>
  );
}