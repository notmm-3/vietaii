import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { Bot, Copy, LineChart, Users } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [
    { title: "About — VIET AI" },
    { name: "description", content: "Discover how VIET AI helps traders use AI bots, expert copy trading, live charts and trading signals." },
    { property: "og:title", content: "About — VIET AI" },
    { property: "og:description", content: "How VIET AI brings AI-powered trading tools into one platform." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <h1 className="font-[Space_Grotesk] text-4xl font-bold md:text-6xl">About VIET AI</h1>
        <p className="mt-5 max-w-3xl text-lg text-muted-foreground">VIET AI is designed for traders who want a professional dashboard with live market visibility, automation, expert strategies and account controls without switching between separate tools.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-4">
          {[
            { icon: LineChart, title: "Live Markets", text: "Real-time crypto pricing, chart widgets and trading views." },
            { icon: Bot, title: "AI Bots", text: "Mock bot activation, earnings simulation and admin bot management." },
            { icon: Copy, title: "Copy Trading", text: "Verified trader profiles with ROI, win-rate and copy controls." },
            { icon: Users, title: "Investor Accounts", text: "Wallets, referrals, verification, support and performance history." },
          ].map((item) => (
            <Card key={item.title} className="glass-card p-6">
              <item.icon className="h-6 w-6 text-primary" />
              <h2 className="mt-4 text-lg font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}

function Header() {
  return <header className="border-b border-border/40 bg-background/70 px-4 py-4 backdrop-blur md:px-8"><div className="mx-auto flex max-w-7xl items-center justify-between"><Link to="/"><Logo /></Link><Button asChild className="gradient-primary text-primary-foreground"><Link to="/auth">Open Dashboard</Link></Button></div></header>;
}