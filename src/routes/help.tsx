import { createFileRoute, Link } from "@tanstack/react-router";
import { LongForm } from "@/components/long-form";
import longMd from "@/content/pages/help.md?raw";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Logo } from "@/components/logo";
import { LifeBuoy, Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/help")({
  head: () => ({ meta: [
    { title: "VietAi Help Center — VietAi" },
    { name: "description", content: "Step-by-step help for VietAi accounts, verification, deposits, withdrawals, Crypto Vault, products, security and troubleshooting." },
    { property: "og:title", content: "VietAi Help Center — VietAi" },
    { property: "og:description", content: "Step-by-step help for VietAi accounts, verification, deposits, withdrawals, Crypto Vault, products, security and troubleshooting." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "https://www.vietai.dev/help" }] }),
  component: HelpPage,
});

function HelpPage() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <h1 className="font-[Space_Grotesk] text-4xl font-bold md:text-6xl">VietAi Help Center — Support, Guides and Frequently Asked Questions</h1>
        <p className="mt-5 max-w-3xl text-lg text-muted-foreground">Get help with sign in, dashboards, deposits, withdrawals, AI bots, copy trading and premium signals.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { icon: LifeBuoy, title: "Dashboard access", text: "Sign in with your registered email and password to reach your dashboard. Contact support if you cannot access your account." },
            { icon: ShieldCheck, title: "Account security", text: "Support covers verification, password guidance and account status checks." },
            { icon: Mail, title: "Trading help", text: "Ask about live markets, bot activations, signal plans, copy trading or wallet requests." },
          ].map((item) => (
            <Card key={item.title} className="glass-card p-6">
              <item.icon className="h-6 w-6 text-primary" />
              <h2 className="mt-4 text-lg font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
            </Card>
          ))}
        </div>
        <Card className="glass-card mt-8 max-w-2xl p-6">
          <div className="mb-4 flex items-center gap-2 font-semibold"><MessageSquare className="h-5 w-5 text-primary" /> Send a support request</div>
          <div className="space-y-3">
            <div><Label>Email</Label><Input type="email" placeholder="you@example.com" /></div>
            <div><Label>Message</Label><Textarea rows={5} placeholder="Tell us what you need help with" /></div>
            <Button className="gradient-primary text-primary-foreground" onClick={() => toast.success("Support request received")}>Submit Request</Button>
          </div>
        </Card>
      </section>
      <LongForm md={longMd} />
    </main>
  );
}

function Header() {
  return <header className="border-b border-border/40 bg-background/70 px-4 py-4 backdrop-blur md:px-8"><div className="mx-auto flex max-w-7xl items-center justify-between"><Logo /><Button asChild className="gradient-primary text-primary-foreground"><Link to="/auth">Sign in</Link></Button></div></header>;
}