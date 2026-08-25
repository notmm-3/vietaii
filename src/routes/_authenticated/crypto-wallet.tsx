import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CoinIcon } from "@/components/coin-icon";
import { useStore, COINS, COIN_RATES } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { toast } from "sonner";
import { Copy, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, Wallet, TrendingUp, ChevronRight, Banknote } from "lucide-react";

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

type Action = "receive" | "send" | "convert" | "sell";

function Page() {
  const user = useStore((s) => s.currentUser())!;
  const cryptoWallets = useStore((s) => s.cryptoWallets);
  const featureEnabled = useStore((s) => s.featureEnabled);
  const navigate = useNavigate();
  const enabled = featureEnabled("cryptoWallet", user.id);

  useEffect(() => { if (!enabled) navigate({ to: "/dashboard" }); }, [enabled, navigate]);

  const holdings = cryptoWallets[user.id] ?? {};
  const totalUsd = COINS.reduce((sum, c) => sum + (holdings[c] ?? 0) * (COIN_RATES[c] ?? 0), 0);
  const [openCoin, setOpenCoin] = useState<string | null>(null);

  if (!enabled) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Crypto Wallet</h1>
        <p className="text-sm text-muted-foreground">Select a coin to open it — send, receive, convert, sell and review its full history.</p>
      </div>

      <Card className="relative overflow-hidden border-primary/20 p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
            <Wallet className="h-3.5 w-3.5" /> Total crypto value
          </div>
          <div className="font-[Space_Grotesk] text-4xl font-bold gradient-text">{fmtUsd(totalUsd)}</div>
          <div className="mt-1 flex items-center gap-1 text-xs text-success"><TrendingUp className="h-3.5 w-3.5" /> Live valuation across {COINS.length} assets</div>
        </div>
      </Card>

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
              <button
                key={c}
                type="button"
                onClick={() => setOpenCoin(c)}
                className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-muted/40"
              >
                <CoinIcon coin={c} size={38} />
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
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            );
          })}
        </div>
      </Card>

      {openCoin && <CoinSheet coin={openCoin} onClose={() => setOpenCoin(null)} />}
    </div>
  );
}

function CoinSheet({ coin, onClose }: { coin: string; onClose: () => void }) {
  const user = useStore((s) => s.currentUser())!;
  const cryptoWallets = useStore((s) => s.cryptoWallets);
  const cryptoTxs = useStore((s) => s.cryptoTxs);
  const [action, setAction] = useState<Action | null>(null);

  const amt = cryptoWallets[user.id]?.[coin] ?? 0;
  const rate = COIN_RATES[coin] ?? 0;
  const txs = useMemo(
    () => cryptoTxs.filter((t) => t.userId === user.id && t.coin === coin),
    [cryptoTxs, user.id, coin],
  );

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-h-[88vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <CoinIcon coin={coin} size={32} /> {coin}
          </DialogTitle>
        </DialogHeader>

        <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
          <div className="text-xs text-muted-foreground">Balance</div>
          <div className="font-[Space_Grotesk] text-2xl font-bold">{amt.toLocaleString(undefined, { maximumFractionDigits: 8 })} {coin}</div>
          <div className="text-sm text-muted-foreground">{fmtUsd(amt * rate)}</div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <Button size="sm" variant="outline" className="flex-col h-auto gap-1 py-3" onClick={() => setAction("receive")}><ArrowDownToLine className="h-4 w-4" /><span className="text-[11px]">Receive</span></Button>
          <Button size="sm" variant="outline" className="flex-col h-auto gap-1 py-3" onClick={() => setAction("send")}><ArrowUpFromLine className="h-4 w-4" /><span className="text-[11px]">Send</span></Button>
          <Button size="sm" variant="outline" className="flex-col h-auto gap-1 py-3" onClick={() => setAction("convert")}><ArrowLeftRight className="h-4 w-4" /><span className="text-[11px]">Convert</span></Button>
          <Button size="sm" variant="outline" className="flex-col h-auto gap-1 py-3" onClick={() => setAction("sell")}><Banknote className="h-4 w-4" /><span className="text-[11px]">Sell</span></Button>
        </div>

        {action && <ActionPanel coin={coin} action={action} onDone={() => setAction(null)} />}

        <div>
          <div className="mb-2 text-sm font-semibold">{coin} transaction history</div>
          <div className="divide-y divide-border/50 rounded-xl border border-border/60">
            {txs.length === 0 && <div className="px-4 py-8 text-center text-sm text-muted-foreground">No {coin} activity yet</div>}
            {txs.map((t) => (
              <div key={t.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <div>
                  <div className="font-medium capitalize">{t.kind.replace(/_/g, " ")}</div>
                  <div className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{t.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })} {t.coin}</div>
                  <Badge variant="outline" className={t.status === "completed" ? "text-success" : t.status === "rejected" ? "text-destructive" : "text-warning"}>{t.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ActionPanel({ coin, action, onDone }: { coin: string; action: Action; onDone: () => void }) {
  const cryptoDepositRequest = useStore((s) => s.cryptoDepositRequest);
  const cryptoWithdrawRequest = useStore((s) => s.cryptoWithdrawRequest);
  const fundTradingFromCrypto = useStore((s) => s.fundTradingFromCrypto);
  const withdrawTradingToCrypto = useStore((s) => s.withdrawTradingToCrypto);

  const [usd, setUsd] = useState(500);
  const [amount, setAmount] = useState(0.01);
  const [address, setAddress] = useState("");
  const [generated, setGenerated] = useState<{ address: string; amount: number } | null>(null);

  return (
    <div className="space-y-4 rounded-xl border border-border/60 p-4">
      {action === "receive" && (
        <>
          <div className="space-y-1.5"><Label>Amount (USD)</Label><Input type="number" value={usd} onChange={(e) => setUsd(Number(e.target.value))} /></div>
          <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
            const r = cryptoDepositRequest(coin, usd);
            if (!r.ok) { toast.error(r.error!); return; }
            if (!r.address) { toast.error("No wallet address is available for this coin yet."); return; }
            setGenerated({ address: r.address, amount: r.amount ?? 0 });
            toast.success("Wallet address generated");
          }}>Generate {coin} address</Button>
          {generated && (
            <div className="space-y-3 rounded-lg bg-muted/30 p-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Send exactly</span><span className="font-semibold">{generated.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })} {coin}</span></div>
              <div className="flex justify-center rounded-lg bg-white p-3"><QRCodeSVG value={generated.address} size={148} /></div>
              <div className="break-all rounded bg-background/60 p-2 text-center font-mono text-xs">{generated.address}</div>
              <Button variant="outline" size="sm" className="w-full" onClick={() => { void navigator.clipboard.writeText(generated.address); toast.success("Address copied"); }}>
                <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy address
              </Button>
            </div>
          )}
        </>
      )}

      {action === "send" && (
        <>
          <div className="space-y-1.5"><Label>Amount ({coin})</Label><Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></div>
          <div className="space-y-1.5"><Label>Destination address</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Paste external wallet address" /></div>
          <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
            const r = cryptoWithdrawRequest(coin, amount, address);
            if (!r.ok) { toast.error(r.error!); return; }
            setAddress("");
            toast.success("Withdrawal submitted for processing");
            onDone();
          }}>Send {coin}</Button>
        </>
      )}

      {action === "convert" && (
        <>
          <div className="space-y-1.5"><Label>Amount</Label><Input type="number" value={usd} onChange={(e) => setUsd(Number(e.target.value))} /></div>
          <div className="grid gap-2">
            <Button variant="outline" onClick={() => {
              const r = fundTradingFromCrypto(coin, usd);
              if (!r.ok) { toast.error(r.error!); return; }
              toast.success("Moved to trading balance"); onDone();
            }}>{coin} → Trading balance</Button>
            <Button variant="outline" onClick={() => {
              const r = withdrawTradingToCrypto(coin, usd);
              if (!r.ok) { toast.error(r.error!); return; }
              toast.success("Moved to crypto wallet"); onDone();
            }}>Trading balance → {coin}</Button>
          </div>
          <p className="text-xs text-muted-foreground">Converting to trading balance treats the amount as {coin}; converting back treats it as USD.</p>
        </>
      )}

      {action === "sell" && (
        <>
          <div className="space-y-1.5"><Label>Amount to sell ({coin})</Label><Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></div>
          <div className="rounded-lg bg-muted/30 p-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">You receive</span><span className="font-semibold">{fmtUsd(amount * (COIN_RATES[coin] ?? 0))}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Rate</span><span>{fmtUsd(COIN_RATES[coin] ?? 0)} / {coin}</span></div>
          </div>
          <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
            const r = fundTradingFromCrypto(coin, amount);
            if (!r.ok) { toast.error(r.error!); return; }
            toast.success(`Sold ${amount} ${coin} to your trading balance`); onDone();
          }}>Sell {coin}</Button>
        </>
      )}
    </div>
  );
}
