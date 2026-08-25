import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore, COINS, COIN_RATES } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { toast } from "sonner";
import { Copy, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, Wallet, TrendingUp, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/crypto-wallet")({
  head: () => ({ meta: [
    { title: "Crypto Wallet — VIET AI" },
    { name: "description", content: "Track your coin balances, receive crypto with QR codes, send on-chain and convert to your trading balance." },
    { property: "og:title", content: "Crypto Wallet — VIET AI" },
    { property: "og:description", content: "Manage BTC, ETH, USDT, SOL, LTC and DOGE balances on VIET AI." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Page,
});

type Action = "receive" | "send" | "convert";

function Page() {
  const user = useStore((s) => s.currentUser())!;
  const cryptoWallets = useStore((s) => s.cryptoWallets);
  const cryptoTxs = useStore((s) => s.cryptoTxs);

  const holdings = cryptoWallets[user.id] ?? {};
  const txs = useMemo(() => cryptoTxs.filter((t) => t.userId === user.id), [cryptoTxs, user.id]);
  const totalUsd = COINS.reduce((sum, c) => sum + (holdings[c] ?? 0) * (COIN_RATES[c] ?? 0), 0);

  const [coin, setCoin] = useState<string>(COINS[0] ?? "BTC");
  const [action, setAction] = useState<Action | null>(null);

  const open = (c: string, a: Action) => { setCoin(c); setAction(a); };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Crypto Wallet</h1>
        <p className="text-sm text-muted-foreground">One place for every coin you hold — receive, send and convert in a couple of taps.</p>
      </div>

      {/* Hero balance */}
      <Card className="relative overflow-hidden border-primary/20 p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <Wallet className="h-3.5 w-3.5" /> Total crypto value
            </div>
            <div className="font-[Space_Grotesk] text-4xl font-bold gradient-text">{fmtUsd(totalUsd)}</div>
            <div className="mt-1 flex items-center gap-1 text-xs text-success"><TrendingUp className="h-3.5 w-3.5" /> Live valuation across {COINS.length} assets</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button className="gradient-primary text-primary-foreground" onClick={() => open(coin, "receive")}><ArrowDownToLine className="mr-1.5 h-4 w-4" /> Receive</Button>
            <Button variant="outline" onClick={() => open(coin, "send")}><ArrowUpFromLine className="mr-1.5 h-4 w-4" /> Send</Button>
            <Button variant="outline" onClick={() => open(coin, "convert")}><ArrowLeftRight className="mr-1.5 h-4 w-4" /> Convert</Button>
          </div>
        </div>
      </Card>

      {/* Asset list */}
      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
          <div className="font-semibold">Your assets</div>
          <span className="text-xs text-muted-foreground">{COINS.length} coins</span>
        </div>
        <div className="divide-y divide-border/50">
          {COINS.map((c) => {
            const amt = holdings[c] ?? 0;
            const usd = amt * (COIN_RATES[c] ?? 0);
            const share = totalUsd > 0 ? (usd / totalUsd) * 100 : 0;
            return (
              <div key={c} className="flex flex-wrap items-center gap-3 px-5 py-4 transition-colors hover:bg-muted/40">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{c}</div>
                <div className="min-w-[110px]">
                  <div className="font-semibold">{c}</div>
                  <div className="text-xs text-muted-foreground">{fmtUsd(COIN_RATES[c] ?? 0)}</div>
                </div>
                <div className="hidden flex-1 sm:block">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full gradient-primary" style={{ width: `${Math.min(100, share)}%` }} />
                  </div>
                  <div className="mt-1 text-[11px] text-muted-foreground">{share.toFixed(1)}% of portfolio</div>
                </div>
                <div className="ml-auto text-right">
                  <div className="font-semibold">{amt.toLocaleString(undefined, { maximumFractionDigits: 6 })}</div>
                  <div className="text-xs text-muted-foreground">{fmtUsd(usd)}</div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" title="Receive" onClick={() => open(c, "receive")}><ArrowDownToLine className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" title="Send" onClick={() => open(c, "send")}><ArrowUpFromLine className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" title="Convert" onClick={() => open(c, "convert")}><ArrowLeftRight className="h-4 w-4" /></Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-0">
        <div className="border-b border-border/60 px-5 py-4 font-semibold">Recent activity</div>
        <div className="divide-y divide-border/50">
          {txs.length === 0 && <div className="px-5 py-10 text-center text-sm text-muted-foreground">No crypto activity yet</div>}
          {txs.map((t) => (
            <div key={t.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted"><Clock className="h-4 w-4 text-muted-foreground" /></div>
                <div>
                  <div className="font-medium capitalize">{t.kind.replace(/_/g, " ")} · {t.coin}</div>
                  <div className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleString()}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold">{t.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })} {t.coin}</div>
                <Badge variant="outline" className={t.status === "completed" ? "text-success" : t.status === "rejected" ? "text-destructive" : "text-warning"}>{t.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <ActionDialog coin={coin} action={action} onClose={() => setAction(null)} />
    </div>
  );
}

function ActionDialog({ coin, action, onClose }: { coin: string; action: Action | null; onClose: () => void }) {
  const cryptoDepositRequest = useStore((s) => s.cryptoDepositRequest);
  const cryptoWithdrawRequest = useStore((s) => s.cryptoWithdrawRequest);
  const fundTradingFromCrypto = useStore((s) => s.fundTradingFromCrypto);
  const withdrawTradingToCrypto = useStore((s) => s.withdrawTradingToCrypto);

  const [selCoin, setSelCoin] = useState(coin);
  const [usd, setUsd] = useState(500);
  const [amount, setAmount] = useState(0.01);
  const [address, setAddress] = useState("");
  const [generated, setGenerated] = useState<{ address: string; amount: number } | null>(null);

  const active = selCoin === coin ? coin : selCoin;
  const cur = action ? coin : coin;
  void cur;

  return (
    <Dialog open={action !== null} onOpenChange={(o) => { if (!o) { onClose(); setGenerated(null); } }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {action === "receive" && `Receive ${coin}`}
            {action === "send" && `Send ${coin}`}
            {action === "convert" && `Convert ${coin}`}
          </DialogTitle>
        </DialogHeader>

        {action === "receive" && (
          <div className="space-y-4">
            <div className="space-y-1.5"><Label>Amount (USD)</Label><Input type="number" value={usd} onChange={(e) => setUsd(Number(e.target.value))} /></div>
            <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
              const r = cryptoDepositRequest(coin, usd);
              if (!r.ok) { toast.error(r.error!); return; }
              if (!r.address) { toast.error("No deposit address available for this coin yet."); return; }
              setGenerated({ address: r.address, amount: r.amount ?? 0 });
              toast.success("Deposit address generated");
            }}>Generate address</Button>
            {generated && (
              <div className="space-y-3 rounded-xl border border-border/60 bg-muted/30 p-4 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Send exactly</span><span className="font-semibold">{generated.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })} {coin}</span></div>
                <div className="flex justify-center rounded-lg bg-white p-3"><QRCodeSVG value={generated.address} size={148} /></div>
                <div className="break-all rounded bg-background/60 p-2 text-center font-mono text-xs">{generated.address}</div>
                <Button variant="outline" size="sm" className="w-full" onClick={() => { void navigator.clipboard.writeText(generated.address); toast.success("Address copied"); }}>
                  <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy address
                </Button>
              </div>
            )}
          </div>
        )}

        {action === "send" && (
          <div className="space-y-4">
            <div className="space-y-1.5"><Label>Amount ({coin})</Label><Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></div>
            <div className="space-y-1.5"><Label>Destination address</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Paste external wallet address" /></div>
            <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
              const r = cryptoWithdrawRequest(coin, amount, address);
              if (!r.ok) { toast.error(r.error!); return; }
              setAddress("");
              toast.success("Withdrawal submitted for processing");
              onClose();
            }}>Send {coin}</Button>
          </div>
        )}

        {action === "convert" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Coin</Label>
              <Select value={active} onValueChange={setSelCoin}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{COINS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Amount</Label><Input type="number" value={usd} onChange={(e) => setUsd(Number(e.target.value))} /></div>
            <div className="grid gap-2">
              <Button variant="outline" onClick={() => {
                const r = fundTradingFromCrypto(active, usd);
                if (!r.ok) { toast.error(r.error!); return; }
                toast.success("Moved to trading balance"); onClose();
              }}>{active} → Trading balance</Button>
              <Button variant="outline" onClick={() => {
                const r = withdrawTradingToCrypto(active, usd);
                if (!r.ok) { toast.error(r.error!); return; }
                toast.success("Moved to crypto wallet"); onClose();
              }}>Trading balance → {active}</Button>
            </div>
            <p className="text-xs text-muted-foreground">Converting to trading balance treats the amount as {active}; converting back treats it as USD.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
