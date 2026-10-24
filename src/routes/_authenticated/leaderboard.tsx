import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LEADERBOARD_GROUPS } from "@/lib/earning-groups";
import { useMemo } from "react";
import { SubmenuButton } from "@/components/submenu-button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { Trophy, Bot, Copy, Cpu, Gem, PieChart, Zap, Medal } from "lucide-react";

export const Route = createFileRoute("/_authenticated/leaderboard")({
  head: () => ({ meta: [
    { title: "Leaderboard — VIET AI" },
    { name: "description", content: "See the top-earning AI bots, copy traders, mining, gold mining, investment plans and signals on VIET AI." },
    { property: "og:title", content: "Leaderboard — VIET AI" },
    { property: "og:description", content: "The highest-earning services on VIET AI, ranked." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  validateSearch: (s: Record<string, unknown>): { group?: string } => ({ group: typeof s.group === "string" ? s.group : undefined }),
  component: Page,
});

function seed(str: string, n: number) { let h = 2166136261 ^ n; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return ((h >>> 0) % 10000) / 10000; }
const DAY = 86400000;
function weekly(id: string, roi: number, users: number) {
  const today = Math.floor(Date.now() / DAY);
  const dow = (new Date().getUTCDay() + 6) % 7; // Monday = 0
  const base = Math.max(users, 50) * (20 + Math.max(roi, 1) * 2);
  let week = 0, todayP = 0;
  for (let d = today - dow; d <= today; d++) { const v = base * (0.6 + seed(id, d) * 0.8) / 7; week += v; if (d === today) todayP = v; }
  const grown = users + Math.floor((today - 20300) * (3 + seed(id, 1) * 12)) ;
  return { week: Math.round(week), today: Math.round(todayP), users: Math.max(users, grown) };
}
type Row = { id: string; name: string; category: string; icon: any; roi: number; users: number; metric: string };

function Page() {
  const bots = useStore((s) => s.bots);
  const traders = useStore((s) => s.traders);
  const miningPlans = useStore((s) => s.miningPlans);
  const plans = useStore((s) => s.investmentPlans);
  const signals = useStore((s) => s.signals);
  const filter = Route.useSearch().group ?? "All";
  const nav = useNavigate();
  const setFilter = (c: string) => nav({ to: "/leaderboard", search: { group: c === "All" ? undefined : c } });

  const rows = useMemo<(Row & { week: number; today: number })[]>(() => [
    ...bots.filter((b) => b.active).map((b) => ({ id: b.id, name: b.name, category: "AI Bots", icon: Bot, roi: b.roi, users: b.users ?? 0, metric: `${b.roi}% ROI` })),
    ...traders.filter((t) => t.active).map((t) => ({ id: t.id, name: t.name, category: "Copy Trading", icon: Copy, roi: t.roi, users: t.followers ?? 0, metric: `${t.roi}% ROI` })),
    ...miningPlans.filter((m) => m.active).map((m) => {
      const gold = m.kind === "gold" || m.coin === "XAU";
      const roi = +(m.dailyRoi * m.durationDays).toFixed(2);
      return { id: m.id, name: m.name, category: gold ? "Gold Mining" : "Mining", icon: gold ? Gem : Cpu, roi, users: m.users ?? 0, metric: `${m.dailyRoi}% daily` };
    }),
    ...plans.filter((p) => p.active).map((p) => ({ id: p.id, name: p.name, category: "Investment Plans", icon: PieChart, roi: p.roi, users: p.investors ?? 0, metric: `${p.roi}% total` })),
    ...signals.filter((s) => s.active).map((s) => ({ id: s.id, name: s.name, category: "Signals", icon: Zap, roi: s.successRate, users: 0, metric: `${s.successRate}% success` })),
  ].map((r) => { const w = weekly(r.category + r.id, r.roi, r.users); return { ...r, users: w.users, week: w.week, today: w.today }; }).sort((a, b) => b.week - a.week), [bots, traders, miningPlans, plans, signals]);

  const cats = LEADERBOARD_GROUPS;
  const shown = rows.filter((r) => filter === "All" || r.category === filter).slice(0, 50);
  const medal = ["text-warning", "text-muted-foreground", "text-accent"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 font-[Space_Grotesk] text-2xl font-bold md:text-3xl"><Trophy className="h-7 w-7 text-warning" /> Leaderboard</h1>
        <p className="text-sm text-muted-foreground">Profit earned this week by each service. Updates daily.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SubmenuButton url="/leaderboard" />
        {cats.map((c) => <Button key={c} size="sm" variant={filter === c ? "default" : "outline"} onClick={() => setFilter(c)}>{c}</Button>)}
      </div>
      <Card className="glass-card divide-y divide-border/40 p-0">
        {shown.length === 0 && <div className="py-10 text-center text-sm text-muted-foreground">Nothing to rank yet.</div>}
        {shown.map((r, i) => (
          <div key={`${r.category}-${r.id}`} className="flex items-center gap-3 p-4">
            <div className="w-8 text-center font-bold">{i < 3 ? <Medal className={`mx-auto h-5 w-5 ${medal[i]}`} /> : `#${i + 1}`}</div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary"><r.icon className="h-4 w-4" /></div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{r.name}</div>
              <div className="text-xs text-muted-foreground">{r.category}{r.users ? ` · ${r.users.toLocaleString()} investors` : ""}</div>
            </div>
            <div className="text-right">
              <div className="font-bold text-success">${r.week.toLocaleString()}</div>
              <div className="text-[11px] text-muted-foreground">this week · +${r.today.toLocaleString()} today · {r.metric}</div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
