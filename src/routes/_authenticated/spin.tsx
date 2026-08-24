import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { toast } from "sonner";
import { TicketPercent, Gift, Coins, Smartphone, Trophy } from "lucide-react";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/_authenticated/spin")({
  head: () => ({ meta: [
    { title: "Spin & Win — VIET AI" },
    { name: "description", content: "Spin the wheel daily and win cash, bonuses, gadgets, and gold coins on VIET AI." },
    { property: "og:title", content: "Spin & Win — VIET AI" },
    { property: "og:description", content: "Spin the wheel daily and win cash, bonuses, gadgets, and gold coins." },
  ]}),
  component: Page,
});

const COLORS = ["bg-primary/30", "bg-accent/30", "bg-success/30", "bg-warning/30", "bg-destructive/30", "bg-muted"];

function Page() {
  const user = useStore((s) => s.currentUser())!;
  const allPrizes = useStore((s) => s.spinPrizes);
  const allWins = useStore((s) => s.spinWins);
  const prizes = useMemo(() => allPrizes.filter((p) => p.active), [allPrizes]);
  const wins = useMemo(() => allWins.filter((w) => w.userId === user.id), [allWins, user.id]);
  const spinWheel = useStore((s) => s.spinWheel);
  const claimPrize = useStore((s) => s.claimPrize);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [lastWin, setLastWin] = useState<{ id: string; prizeLabel: string; kind: string; value: number } | null>(null);

  const handleSpin = async () => {
    if (spinning) return;
    setSpinning(true);
    setRotation((r) => r + 720 + Math.floor(Math.random() * 360));
    await new Promise((r) => setTimeout(r, 2000));
    const res = spinWheel();
    if (!res.ok || !res.win) { toast.error(res.error ?? "Spin failed"); setSpinning(false); return; }
    setLastWin(res.win);
    toast.success(`You won ${res.win.prizeLabel}!`);
    setSpinning(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Spin & Win</h1>
        <p className="text-sm text-muted-foreground">Spin the wheel for a chance to win cash, bonuses, gadgets, and gold coins.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="glass-card p-6 lg:col-span-2 flex flex-col items-center justify-center">
          <div className="relative h-64 w-64 md:h-80 md:w-80">
            <div
              className="h-full w-full rounded-full border-4 border-primary/30 shadow-2xl transition-transform duration-[2000ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {prizes.map((p, i) => {
                const angle = (360 / prizes.length) * i;
                return (
                  <div
                    key={p.id}
                    className={`absolute inset-0 ${COLORS[i % COLORS.length]} flex items-center justify-center rounded-full`}
                    style={{ clipPath: `polygon(50% 50%, ${50 + 50 * Math.cos((angle - 90) * Math.PI / 180)}% ${50 + 50 * Math.sin((angle - 90) * Math.PI / 180)}%, ${50 + 50 * Math.cos((angle + 360 / prizes.length - 90) * Math.PI / 180)}% ${50 + 50 * Math.sin((angle + 360 / prizes.length - 90) * Math.PI / 180)}%)` }}
                  >
                    <span className="absolute text-[10px] font-semibold text-center" style={{ transform: `rotate(${angle + (180 / prizes.length)}deg) translateY(-75%)` }}>
                      {p.label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-2 z-10">
              <div className="h-0 w-0 border-l-8 border-r-8 border-t-12 border-l-transparent border-r-transparent border-t-primary" />
            </div>
          </div>

          <Button
            size="lg"
            className="mt-8 gradient-primary text-primary-foreground"
            onClick={handleSpin}
            disabled={spinning || prizes.length === 0}
          >
            <TicketPercent className="mr-2 h-5 w-5" /> {spinning ? "Spinning..." : "SPIN NOW"}
          </Button>

          {lastWin && (
            <div className="mt-6 rounded-xl border border-primary/30 bg-primary/10 px-6 py-4 text-center">
              <div className="text-sm text-muted-foreground">Last result</div>
              <div className="font-[Space_Grotesk] text-xl font-bold">{lastWin.prizeLabel}</div>
              {lastWin.kind !== "nothing" && (
                <Button className="mt-2" onClick={() => { const r = claimPrize(lastWin.id); if (r.ok) toast.success("Prize claimed!"); }}>
                  <Gift className="mr-1.5 h-4 w-4" /> Claim Prize
                </Button>
              )}
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="glass-card p-5">
            <div className="mb-3 font-semibold flex items-center gap-2"><Trophy className="h-4 w-4 text-primary" /> Prize Pool</div>
            <div className="space-y-2">
              {prizes.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm rounded-lg border border-border/40 p-2">
                  <span>{p.label}</span>
                  <Badge variant="outline" className="text-xs">{p.weight}x</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass-card p-5">
            <div className="mb-3 font-semibold">My Winnings</div>
            {wins.length === 0 ? (
              <div className="py-4 text-center text-sm text-muted-foreground">No spins yet. Try your luck!</div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {wins.map((w) => (
                  <div key={w.id} className="flex items-center justify-between rounded-lg border border-border/40 p-2 text-sm">
                    <div className="flex items-center gap-2">
                      {w.kind === "cash" && <Coins className="h-4 w-4 text-success" />}
                      {w.kind === "item" && <Gift className="h-4 w-4 text-primary" />}
                      {w.kind === "bonus" && <TicketPercent className="h-4 w-4 text-warning" />}
                      {w.kind === "nothing" && <span className="h-4 w-4" />}
                      <span>{w.prizeLabel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={w.claimed ? "default" : "outline"} className={w.claimed ? "bg-success/20 text-success" : ""}>{w.claimed ? "Claimed" : "Unclaimed"}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
