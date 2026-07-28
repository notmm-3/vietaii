import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { ShieldCheck, Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/account-verified")({
  head: () => ({ meta: [
    { title: "Account Verified — VIET AI" },
    { name: "description", content: "Your VIET AI account verification status." },
    { property: "og:title", content: "Account Verified — VIET AI" },
    { property: "og:description", content: "Verification status for your account." },
  ]}),
  component: Page,
});

function Page() {
  const user = useStore((s) => s.currentUser())!;
  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Account Verification</h1><p className="text-sm text-muted-foreground">Verified accounts unlock higher limits.</p></div>
      <Card className="glass-card p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full gradient-primary"><ShieldCheck className="h-8 w-8 text-primary-foreground" /></div>
        <div className="mt-3 font-[Space_Grotesk] text-xl font-bold">{user.verified ? "You're Verified" : "Verification Pending"}</div>
        <Badge className={"mt-2 " + (user.verified ? "bg-success/20 text-success" : "bg-warning/20 text-warning")}>{user.verified ? "VERIFIED" : "PENDING"}</Badge>
        <div className="mt-6 space-y-2 text-left text-sm">
          {["Email confirmation", "Phone confirmation", "Identity document", "Proof of address"].map((s) => (
            <div key={s} className="flex items-center justify-between rounded-lg border border-border/40 p-3"><span>{s}</span>{user.verified ? <Check className="h-4 w-4 text-success" /> : <Badge variant="outline">Pending</Badge>}</div>
          ))}
        </div>
      </Card>
    </div>
  );
}