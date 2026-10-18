import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { Bot, Copy, Cpu, Coins, Zap, ShieldCheck, Globe2, Gauge } from "lucide-react";

const TITLE = "About VietAi – AI Trading Platform for Crypto, Forex & Automated Investing";
const DESCRIPTION =
  "VietAi is a leading AI trading platform offering automated trading bots, copy trading, cloud mining, and multi-asset investing. Trade smarter with advanced AI tools.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "keywords", content: "AI trading platform, crypto trading, automated trading, investment platform" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.vietai.dev/about" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "VietAi",
          url: "https://www.vietai.dev",
          description: DESCRIPTION,
          sameAs: ["https://www.vietai.dev"],
        }),
      },
    ],
  }),
  component: AboutPage,
});

const ECOSYSTEM = [
  { icon: Bot, title: "Automated AI Trading Bots", text: "Hands-free automated trading across crypto, forex, indices, metals and stocks." },
  { icon: Copy, title: "Copy Trading", text: "Follow and replicate verified expert traders with transparent ROI and win rates." },
  { icon: Cpu, title: "Cloud Mining Services", text: "Earn crypto daily without buying, hosting or maintaining any hardware." },
  { icon: Coins, title: "Gold Investment", text: "Commodity-backed machines with fixed daily USD earnings for diversification." },
  { icon: Zap, title: "Premium Trading Signals", text: "Analyst-grade calls with entry, exit and risk management strategies." },
];

const PILLARS = [
  { icon: ShieldCheck, title: "Secure by design", text: "Advanced encryption, cold-storage protection and multi-layer authentication safeguard user data and funds." },
  { icon: Gauge, title: "Fast & reliable", text: "High-performance servers and real-time data integration deliver fast execution and continuous uptime." },
  { icon: Globe2, title: "Global community", text: "Institutional-grade tools for individual traders, simple for beginners and powerful for professionals." },
];

function AboutPage() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <article className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8">
        <h1 className="font-[Space_Grotesk] text-4xl font-bold md:text-5xl">
          About VietAi — AI Trading Platform for Crypto, Forex &amp; Automated Investing
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          VietAi is a leading AI-powered trading platform designed to help individuals and investors access global
          financial markets with advanced automation and professional tools. Built for the modern digital economy,
          VietAi combines crypto trading, forex, stocks, cloud mining and copy trading into one powerful ecosystem.
        </p>
        <p className="mt-4 text-muted-foreground">
          Our platform is focused on delivering smart investing solutions through cutting-edge artificial intelligence,
          enabling users to trade efficiently, diversify portfolios and generate potential returns without complex
          manual strategies.
        </p>

        <h2 className="mt-12 font-[Space_Grotesk] text-2xl font-bold md:text-3xl">AI-Powered Trading &amp; Investment Platform</h2>
        <p className="mt-3 text-muted-foreground">
          VietAi leverages advanced algorithms and data-driven models to power automated trading bots, real-time market
          analysis and precision trade execution. These technologies help users take advantage of market opportunities
          24/7 across multiple asset classes, including cryptocurrencies, forex, indices, metals and stocks.
        </p>

        <h2 className="mt-12 font-[Space_Grotesk] text-2xl font-bold md:text-3xl">All-in-One Financial Ecosystem</h2>
        <p className="mt-3 text-muted-foreground">
          As a complete online trading and investment platform, VietAi offers:
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {ECOSYSTEM.map((item) => (
            <Card key={item.title} className="glass-card p-6">
              <item.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
            </Card>
          ))}
        </div>
        <p className="mt-6 text-muted-foreground">
          This all-in-one approach allows users to maximize earning potential while minimizing complexity.
        </p>

        <h2 className="mt-12 font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Secure, Fast &amp; Reliable Trading Infrastructure</h2>
        <p className="mt-3 text-muted-foreground">
          VietAi is built with a focus on security, speed and reliability. The platform uses advanced encryption, cold
          storage protection and multi-layer authentication systems to safeguard user data and funds. With
          high-performance servers and real-time data integration, traders benefit from fast execution and continuous
          uptime.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {PILLARS.map((p) => (
            <Card key={p.title} className="glass-card p-6">
              <p.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.text}</p>
            </Card>
          ))}
        </div>

        <h2 className="mt-12 font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Global Trading Community</h2>
        <p className="mt-3 text-muted-foreground">
          VietAi serves a growing community of traders worldwide, offering access to institutional-grade trading tools
          for individuals. The platform is designed to be user-friendly for beginners while still powerful enough for
          experienced investors looking for automation and scalability.
        </p>

        <h2 className="mt-12 font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Our Mission</h2>
        <p className="mt-3 text-muted-foreground">
          Our mission is to make AI trading and digital investing accessible to everyone, providing innovative tools
          that simplify trading, enhance performance and unlock new financial opportunities in the global market.
        </p>

        <Card className="glass-card mt-12 gradient-primary p-8 text-center text-primary-foreground">
          <h2 className="font-[Space_Grotesk] text-2xl font-bold">Start trading with VietAi</h2>
          <p className="mx-auto mt-2 max-w-xl opacity-90">
            Create a free account and activate AI bots, copy trading, mining and premium signals in minutes.
          </p>
          <Button asChild size="lg" className="mt-6 bg-background text-foreground hover:bg-background/90">
            <Link to="/auth" search={{ mode: "register" }}>Create Free Account</Link>
          </Button>
        </Card>
      </article>
    </main>
  );
}

function Header() {
  return (
    <header className="border-b border-border/40 bg-background/70 px-4 py-4 backdrop-blur md:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Logo />
        <Button asChild className="gradient-primary text-primary-foreground"><Link to="/auth">Open Dashboard</Link></Button>
      </div>
    </header>
  );
}
