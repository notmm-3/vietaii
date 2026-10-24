import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { TradingViewTicker, TradingViewMini } from "@/components/tradingview";
import { Sparkline } from "@/components/mini-sparkline";
import { useCryptoPrices, fmtUsd } from "@/lib/prices";
import { loadCloudReviews } from "@/lib/reviews-cloud";
import { useStore } from "@/lib/store";
import {
  ShieldCheck, Zap, Bot, Copy, BarChart3, PieChart, Globe,
  ArrowRight, Check, Star, Users, Award, LineChart, Lock, Rocket, TrendingUp,
  Cpu, Menu, X,
} from "lucide-react";
import heroImg from "@/assets/hero-trading.jpg";
import miningImg from "@/assets/mining-farm.jpg";
import aiImg from "@/assets/ai-bots.jpg";
import copyImg from "@/assets/copy-traders.jpg";
import securityImg from "@/assets/security.jpg";
import signalsImg from "@/assets/signals-app.jpg";

export const Route = createFileRoute("/")({
  head: () => {
    const url = "https://id-preview--62e52d56-3c9d-4266-a23e-f8b5a188c359.lovable.app";
    return {
      meta: [
        { title: "VIET AI — Crypto Trading & Investment Platform" },
        { name: "description", content: "Trade crypto, forex, and stocks with live markets, AI bots, copy trading, premium signals, and crypto mining on VIET AI." },
        { name: "keywords", content: "crypto trading, AI trading bots, copy trading, premium signals, crypto mining, bitcoin, ethereum, VIET AI" },
        { name: "author", content: "VIET AI" },
        { name: "robots", content: "index, follow" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "VIET AI — Crypto Trading & Investment Platform" },
        { name: "twitter:description", content: "Trade global markets with AI bots, copy trading, and premium signals." },
        { property: "og:title", content: "VIET AI — Crypto Trading & Investment Platform" },
        { property: "og:description", content: "Trade global markets with AI bots, copy trading, and premium signals." },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "VIET AI" },
      ],
      links: [
        { rel: "canonical", href: url },
      ],
      scripts: [
        {
          type: "application/ld+json",
          innerHTML: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "VIET AI",
            url,
            description: "Modern crypto trading and investment platform with AI bots, copy trading, and premium signals.",
            sameAs: ["https://twitter.com/vietai"],
          }),
        },
      ],
    };
  },
  component: Landing,
});


function MobileNav() {
  const [open, setOpen] = useState(false);
  const links = [
    { label: "Markets", href: "#markets" },
    { label: "Features", href: "#features" },
    { label: "Mining", href: "#mining" },
    { label: "Plans", href: "#plans" },
    { label: "Reviews", to: "/reviews" },
    { label: "About", to: "/about" },
    { label: "Sign in", to: "/auth" },
    { label: "Get Started", to: "/auth", search: { mode: "register" } },
  ];

  return (
    <div className="md:hidden">
      <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label="Toggle menu">
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>
      {open && (
        <div className="fixed inset-x-0 top-14 z-50 border-b border-border/40 bg-background/95 backdrop-blur-xl px-4 py-4 shadow-lg">
          <div className="flex flex-col gap-3 text-sm">
            {links.map((l) =>
              l.to ? (
                <Link
                  key={l.label}
                  to={l.to}
                  search={l.search as any}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted"
                >
                  {l.label}
                </Link>
              ) : (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted"
                >
                  {l.label}
                </a>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Landing() {
  useEffect(() => { void loadCloudReviews(); }, []);
  const user = useStore((s) => s.currentUser());
  const [hydrated, setHydrated] = useState(false);
  const prices = useCryptoPrices();
  const allReviews = useStore((s) => s.reviews);
  const reviews = [...allReviews.filter((r) => r.published)].sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)).slice(0, 6);
  const cryptos = [
    { key: "bitcoin", label: "Bitcoin" },
    { key: "ethereum", label: "Ethereum" },
    { key: "binancecoin", label: "BNB" },
    { key: "solana", label: "Solana" },
  ];

  useEffect(() => setHydrated(true), []);

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-40 border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
          <Logo />
          <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#markets" className="hover:text-foreground">Markets</a>
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#mining" className="hover:text-foreground">Mining</a>
            <a href="#plans" className="hover:text-foreground">Plans</a>
            <Link to="/reviews" className="hover:text-foreground">Reviews</Link>
            <Link to="/about" className="hover:text-foreground">About</Link>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <MobileNav />
            {hydrated && user ? (
              <Button asChild className="gradient-primary text-primary-foreground hidden md:inline-flex"><Link to="/dashboard">Dashboard</Link></Button>
            ) : (
              <>
                <Button asChild variant="ghost" className="hidden md:inline-flex"><Link to="/auth">Sign in</Link></Button>
                <Button asChild className="gradient-primary text-primary-foreground hidden md:inline-flex"><Link to="/auth" search={{ mode: "register" }}>Get Started</Link></Button>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-40">
          <div className="absolute left-1/4 top-24 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
          <div className="absolute right-1/4 top-40 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
        </div>
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-2 md:px-8 md:py-24">
          <div>
            <Badge variant="outline" className="mb-4 border-primary/40 bg-primary/10 text-primary">● Live markets 24/7</Badge>
            <h1 className="font-[Space_Grotesk] text-4xl font-bold leading-tight md:text-6xl">
              Trade Global Markets<br /><span className="gradient-text">With Confidence</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              AI-powered trading bots, copy trading from verified experts, and premium signals on one professional platform.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="gradient-primary text-primary-foreground hover:opacity-90">
                <Link to="/auth" search={{ mode: "register" }}>Start Trading <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline"><Link to="/auth">Sign in</Link></Button>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 text-sm">
              <div><div className="text-2xl font-bold gradient-text">2.4M+</div><div className="text-muted-foreground">Active traders</div></div>
              <div><div className="text-2xl font-bold gradient-text">$8.2B</div><div className="text-muted-foreground">Volume traded</div></div>
              <div><div className="text-2xl font-bold gradient-text">99.9%</div><div className="text-muted-foreground">Uptime</div></div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-border/60">
              <img src={heroImg} alt="Holographic crypto trading dashboard with glowing blue candlestick charts" width={1600} height={1104} className="h-64 w-full object-cover md:h-80" />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
            </div>
            <Card className="glass-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">BTC / USDT</div>
                  <div className="text-2xl font-bold">{fmtUsd(prices.bitcoin.price, 0)}</div>
                </div>
                <Badge className="bg-success/20 text-success">+{prices.bitcoin.change24h.toFixed(2)}%</Badge>
              </div>
              <TradingViewMini symbol="BINANCE:BTCUSDT" />
            </Card>
          </div>
        </div>
        <div className="border-y border-border/40 bg-background/40">
          <TradingViewTicker />
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <div className="mb-12 text-center">
          <h2 className="font-[Space_Grotesk] text-3xl font-bold md:text-4xl">Why Trade With Us</h2>
          <p className="mt-3 text-muted-foreground">Institutional-grade tools for individual traders</p>
        </div>
        <div className="grid gap-5 md:grid-cols-4">
          {[
            { icon: LineChart, title: "Trading Tools", desc: "Advanced charting, indicators, and analytics" },
            { icon: Globe, title: "Trading Products", desc: "Forex, Crypto, Stocks, Metals, Indices" },
            { icon: Zap, title: "Trading Platforms", desc: "Web, mobile, and API access" },
            { icon: PieChart, title: "Portfolio Diversify", desc: "Multi-asset allocation strategies" },
          ].map((f) => (
            <Card key={f.title} className="glass-card p-6 transition hover:border-primary/50 hover:shadow-[var(--shadow-glow)]">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl gradient-primary shadow-lg">
                <f.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <div className="text-lg font-semibold">{f.title}</div>
              <div className="mt-2 text-sm text-muted-foreground">{f.desc}</div>
            </Card>
          ))}
        </div>
      </section>

      <section id="markets" className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-[Space_Grotesk] text-3xl font-bold">Live Crypto Markets</h2>
            <p className="mt-2 text-muted-foreground">Real-time prices powered by CoinGecko</p>
          </div>
          <Button asChild variant="outline"><Link to="/live-markets">View all</Link></Button>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {cryptos.map((c, i) => {
            const p = prices[c.key];
            const up = p.change24h >= 0;
            return (
              <Card key={c.key} className="glass-card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">{p.symbol}/USDT</div>
                    <div className="text-xl font-bold">{fmtUsd(p.price, p.price > 100 ? 0 : 2)}</div>
                  </div>
                  <Badge className={up ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"}>
                    {up ? "+" : ""}{p.change24h.toFixed(2)}%
                  </Badge>
                </div>
                <div className="mt-3"><Sparkline trend={up ? "up" : "down"} height={50} seed={i} /></div>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: "Forex", icon: Globe },
            { label: "Stocks", icon: BarChart3 },
            { label: "Metals", icon: Award },
            { label: "Indices", icon: TrendingUp },
          ].map((p) => (
            <Card key={p.label} className="glass-card flex flex-col items-center gap-3 p-8 text-center transition hover:border-primary/40">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl gradient-primary"><p.icon className="h-7 w-7 text-primary-foreground" /></div>
              <div className="text-lg font-semibold">{p.label}</div>
              <div className="text-xs text-muted-foreground">Deep liquidity, tight spreads</div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="glass-card p-8">
            <img src={aiImg} alt="Neural network of glowing blue nodes representing AI trading bots" width={1200} height={900} loading="lazy" className="mb-6 h-44 w-full rounded-xl object-cover" />
            <Bot className="mb-3 h-10 w-10 text-primary" />
            <h3 className="text-2xl font-semibold">AI Trading Bots</h3>
            <p className="mt-2 text-muted-foreground">Automated strategies engineered by our quant team. Start earning in minutes with pre-built bots.</p>
            <ul className="mt-4 space-y-2 text-sm">
              {["Quantum Alpha — 12% ROI", "Neural Scalper — 24% ROI", "DeepGrid Pro — 18% ROI"].map((x) => (
                <li key={x} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" />{x}</li>
              ))}
            </ul>
            <Button asChild className="mt-6 gradient-primary text-primary-foreground"><Link to="/ai-bots">Explore Bots</Link></Button>
          </Card>
          <Card className="glass-card p-8">
            <img src={copyImg} alt="Professional traders monitoring market screens in a dark trading room" width={1200} height={900} loading="lazy" className="mb-6 h-44 w-full rounded-xl object-cover" />
            <Copy className="mb-3 h-10 w-10 text-accent" />
            <h3 className="text-2xl font-semibold">Copy Trading</h3>
            <p className="mt-2 text-muted-foreground">Mirror the trades of verified expert traders with a single click.</p>
            <ul className="mt-4 space-y-2 text-sm">
              {["12+ verified experts", "Real-time position mirroring", "Full transparency and analytics"].map((x) => (
                <li key={x} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" />{x}</li>
              ))}
            </ul>
            <Button asChild className="mt-6 gradient-primary text-primary-foreground"><Link to="/copy-trading">Browse Experts</Link></Button>
          </Card>
        </div>
      </section>

      <section id="mining" className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <Card className="glass-card grid gap-0 overflow-hidden md:grid-cols-2">
          <img src={miningImg} alt="Crypto mining farm with rows of GPU rigs lit in blue" width={1200} height={900} loading="lazy" className="h-full min-h-[280px] w-full object-cover" />
          <div className="p-8 md:p-10">
            <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">New</Badge>
            <h2 className="mt-3 font-[Space_Grotesk] text-3xl font-bold tracking-tight">Cloud Mining & Gold</h2>
            <p className="mt-3 text-muted-foreground">Rent hashrate from our green data centres to mine BTC, ETH and LTC, or take a stake in licensed gold extraction sites. Either way the rewards land in your wallet every single day — no hardware, no maintenance.</p>
            <ul className="mt-5 space-y-2 text-sm">
              {["Crypto hashrate and physical gold in one place", "Daily payouts credited automatically", "Contracts from $50 with live output stats"].map((x) => (
                <li key={x} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" />{x}</li>
              ))}
            </ul>
            <Button asChild className="mt-6 gradient-primary text-primary-foreground"><Link to="/mining"><Cpu className="mr-2 h-4 w-4" />Start Mining</Link></Button>
          </div>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="glass-card overflow-hidden">
            <img src={signalsImg} alt="Mobile trading app showing premium crypto signal alerts" width={1200} height={900} loading="lazy" className="h-56 w-full object-cover" />
            <div className="p-8">
              <h3 className="text-2xl font-semibold">Premium Signals</h3>
              <p className="mt-2 text-muted-foreground">Momentum, breakout and swing setups delivered in real time with entries, targets and stop levels.</p>
              <Button asChild className="mt-5 gradient-primary text-primary-foreground"><Link to="/signals">View Signal Plans</Link></Button>
            </div>
          </Card>
          <Card className="glass-card overflow-hidden">
            <img src={securityImg} alt="Digital vault shield hologram representing asset security" width={1200} height={900} loading="lazy" className="h-56 w-full object-cover" />
            <div className="p-8">
              <h3 className="text-2xl font-semibold">Your Funds, Protected</h3>
              <p className="mt-2 text-muted-foreground">Cold storage custody, 256-bit encryption, 2FA and continuous monitoring across every account.</p>
              <Button asChild variant="outline" className="mt-5"><Link to="/about">How we secure funds</Link></Button>
            </div>
          </Card>
        </div>
      </section>

      <section id="plans" className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <div className="mb-10 text-center">
          <h2 className="font-[Space_Grotesk] text-3xl font-bold md:text-4xl">Investment Opportunities</h2>
          <p className="mt-3 text-muted-foreground">Choose the plan that fits your ambition</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { name: "Starter", roi: "308%", range: "$100 – $999", perks: ["Basic AI bots", "Community signals", "24/7 support"] },
            { name: "Pro", roi: "515%", range: "$1K – $10K", perks: ["Premium AI bots", "Copy trading access", "Priority support"], featured: true },
            { name: "Elite", roi: "820%", range: "$10K+", perks: ["All bots and signals", "Personal manager", "VIP webinars"] },
          ].map((p) => (
            <Card key={p.name} className={`glass-card p-8 ${p.featured ? "border-primary/60 shadow-[var(--shadow-glow)]" : ""}`}>
              {p.featured && <Badge className="mb-3 gradient-primary text-primary-foreground">Most Popular</Badge>}
              <div className="text-sm uppercase tracking-widest text-muted-foreground">{p.name}</div>
              <div className="mt-2 text-5xl font-bold gradient-text">{p.roi}</div>
              <div className="text-sm text-muted-foreground">Est. annual ROI</div>
              <div className="mt-4 text-sm">Investment range: <span className="font-medium">{p.range}</span></div>
              <ul className="mt-4 space-y-2 text-sm">
                {p.perks.map((x) => <li key={x} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" />{x}</li>)}
              </ul>
              <Button asChild className="mt-6 w-full gradient-primary text-primary-foreground"><Link to="/auth" search={{ mode: "register" }}>Get Started</Link></Button>
            </Card>
          ))}
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <Card className="glass-card p-10">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <ShieldCheck className="mb-3 h-10 w-10 text-success" />
              <div className="text-lg font-semibold">Bank-grade Security</div>
              <p className="mt-1 text-sm text-muted-foreground">256-bit encryption and cold storage for user assets.</p>
            </div>
            <div>
              <Rocket className="mb-3 h-10 w-10 text-primary" />
              <div className="text-lg font-semibold">Lightning Fast Execution</div>
              <p className="mt-1 text-sm text-muted-foreground">Ultra-low latency order routing.</p>
            </div>
            <div>
              <Users className="mb-3 h-10 w-10 text-accent" />
              <div className="text-lg font-semibold">2.4M+ Traders</div>
              <p className="mt-1 text-sm text-muted-foreground">Trusted by traders in 100+ countries.</p>
            </div>
          </div>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="mb-10 text-center">
          <h2 className="font-[Space_Grotesk] text-3xl font-bold md:text-4xl">Loved by traders worldwide</h2>
          <p className="mt-3 text-muted-foreground">Real feedback from the VIET AI community, gathered since 2023</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/40 px-4 py-2">
              <div className="flex text-warning">{[1,2,3,4,5].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
              <span className="text-sm font-semibold">{allReviews.length ? (allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length).toFixed(1) : "5.0"} / 5.0</span>
              <span className="text-xs text-muted-foreground">· {allReviews.length} verified reviews</span>
            </div>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((t) => (
            <Card key={t.id} className="glass-card flex flex-col p-6">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex text-warning">{[1,2,3,4,5].map((i) => <Star key={i} className={`h-4 w-4 ${i <= t.rating ? "fill-current" : "opacity-25"}`} />)}</div>
                <span className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short" })}</span>
              </div>
              {t.title && <div className="mt-1 font-semibold">{t.title}</div>}
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{t.body}</p>
              <div className="mt-4 text-sm font-medium">{t.name} <span className="font-normal text-muted-foreground">• Verified trader</span></div>
            </Card>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Button asChild variant="outline"><Link to="/reviews">Read all reviews & leave yours</Link></Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <Card className="glass-card gradient-primary border-transparent p-12 text-center text-primary-foreground">
          <Lock className="mx-auto mb-4 h-10 w-10" />
          <h2 className="font-[Space_Grotesk] text-3xl font-bold md:text-4xl">Start Trading with VIET AI Today</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-90">Join millions of traders on a modern crypto and investment platform.</p>
          <Button asChild size="lg" className="mt-6 bg-background text-foreground hover:bg-background/90">
            <Link to="/auth" search={{ mode: "register" }}>Create Free Account <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </Card>
      </section>

      <footer className="border-t border-border/40 bg-background/40">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 md:px-8">
          <div>
            <Logo />
            <p className="mt-3 text-sm text-muted-foreground">Modern crypto trading and investment platform for the AI era.</p>
          </div>
          <div>
            <div className="mb-3 text-sm font-semibold">Platform</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/platform/$slug" params={{ slug: "live-markets" }} className="hover:text-foreground">Live Markets</Link></li>
              <li><Link to="/platform/$slug" params={{ slug: "ai-bots" }} className="hover:text-foreground">AI Bots</Link></li>
            <li><Link to="/platform/$slug" params={{ slug: "mining" }} className="hover:text-foreground">Mining</Link></li>
            <li><Link to="/platform/$slug" params={{ slug: "gold-mining" }} className="hover:text-foreground">Gold Mining</Link></li>
              <li><Link to="/platform/$slug" params={{ slug: "copy-trading" }} className="hover:text-foreground">Copy Trading</Link></li>
              <li><Link to="/platform/$slug" params={{ slug: "premium-signals" }} className="hover:text-foreground">Premium Signals</Link></li>
            </ul>
          </div>
          <div>
            <Link to="/company" className="mb-3 block text-sm font-semibold hover:text-primary">Company</Link>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-foreground">About</Link></li>
              <li><Link to="/careers" className="hover:text-foreground">Careers</Link></li>
              <li><Link to="/blog" className="hover:text-foreground">Blog</Link></li>
              <li><Link to="/learn" className="hover:text-foreground">Learning Center</Link></li>
              <li><Link to="/faq" className="hover:text-foreground">FAQ</Link></li>
              <li><Link to="/reviews" className="hover:text-foreground">Reviews</Link></li>
              <li><Link to="/help" className="hover:text-foreground">Support</Link></li>
            </ul>
          </div>
          <div>
            <div className="mb-3 text-sm font-semibold">Supported Assets</div>
            <div className="flex flex-wrap gap-2">
              {["BTC","ETH","BNB","SOL","USDT","XRP","ADA","DOGE"].map((s) => (
                <span key={s} className="rounded-full border border-border/60 bg-card/40 px-3 py-1 text-xs">{s}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-border/40 px-4 py-4 text-center text-xs text-muted-foreground md:px-8">
          © 2026 VIET AI. All rights reserved. Trading involves risk.
        </div>
      </footer>
    </div>
  );
}
