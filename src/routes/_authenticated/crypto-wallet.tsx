import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore, COINS, COIN_RATES } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
import { toast } from "sonner";
import { Bitcoin, Copy, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, Wallet } from "lucide-react";

export const Route = createFileRoute("/_authenticated/crypto-wallet")({
  head: () => ({ meta: [
    { title: "Crypto Wallet — VIET AI" },
    { name: "description", content: "Generate deposit addresses, withdraw crypto and move funds between your crypto and trading balances." },
    { property: "og:title", content: "Crypto Wallet — VIET AI" },
    { property: "og:description", content: "Manage BTC, ETH, USDT, SOL, LTC and DOGE balances on VIET AI." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Page,
});

function Page() {
  const user = useStore((s) => s.currentUser())!;
  const cryptoWallets = useStore((s) => s.cryptoWallets);
  const cryptoTxs = useStore((s) => s.cryptoTxs);
  const cryptoDepositRequest = useStore((s) => s.cryptoDepositRequest);
  const cryptoWithdrawRequest = useStore((s) => s.cryptoWithdrawRequest);
  const fundTradingFromCrypto = useStore((s) => s.fundTradingFromCrypto);
  const withdrawTradingToCrypto = useStore((s) => s.withdrawTradingToCrypto);

  const holdings = cryptoWallets[user.id] ?? {};
  const txs = useMemo(() => cryptoTxs.filter((t) => t.userId === user.id), [cryptoTxs, user.id]);
  const totalUsd = COINS.reduce((sum, c) => sum + (holdings[c] ?? 0) * (COIN_RATES[c] ?? 0), 0);

  const [depCoin, setDepCoin] = useState<string>("BTC");
  const [depUsd, setDepUsd] = useState(500);
  const [generated, setGenerated] = useState<{ coin: string; address: string; amount: number } | null>(null);

  const [wdCoin, setWdCoin] = useState<string>("BTC");
  const [wdAmount, setWdAmount] = useState(0.01);
  const [wdAddress, setWdAddress] = useState("");

  const [swapCoin, setSwapCoin] = useState<string>("USDT");
  const [swapAmount, setSwapAmount] = useState(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Crypto Wallet</h1>
        <p className="text-sm text-muted-foreground">Generate deposit addresses, withdraw on-chain and move value to your trading balance.</p>
      </div>

      <Card className="glass-card p-5">
        <div className="flex items-center gap-3">
          <Wallet className="h-6 w-6 text-primary" />
          <div>
            <div className="text-xs text-muted-foreground">Total crypto value</div>
            <div className="font-[Space_Grotesk] text-2xl font-bold gradient-text">{fmtUsd(totalUsd)}</div>
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {COINS.map((c) => (
          <Card key={c} className="glass-card flex items-center justify-between p-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Bitcoin className="h-4 w-4" /></div>
              <div>
                <div className="font-semibold">{c}</div>
                <div className="text-xs text-muted-foreground">{fmtUsd(COIN_RATES[c] ?? 0)}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">{(holdings[c] ?? 0).toLocaleString(undefined, { maximumFractionDigits: 6 })}</div>
              <div className="text-xs text-muted-foreground">{fmtUsd((holdings[c] ?? 0) * (COIN_RATES[c] ?? 0))}</div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="glass-card p-6">
        <Tabs defaultValue="receive">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="receive"><ArrowDownToLine className="mr-1.5 h-4 w-4" /> Receive</TabsTrigger>
            <TabsTrigger value="send"><ArrowUpFromLine className="mr-1.5 h-4 w-4" /> Send</TabsTrigger>
            <TabsTrigger value="convert"><ArrowLeftRight className="mr-1.5 h-4 w-4" /> Convert</TabsTrigger>
          </TabsList>

          <TabsContent value="receive" className="mt-6 max-w-md space-y-4">
            <div className="space-y-1.5">
              <Label>Coin</Label>
              <Select value={depCoin} onValueChange={setDepCoin}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{COINS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Amount (USD)</Label><Input type="number" value={depUsd} onChange={(e) => setDepUsd(Number(e.target.value))} /></div>
            <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
              const r = cryptoDepositRequest(depCoin, depUsd);
              if (!r.ok) { toast.error(r.error!); return; }
              if (!r.address) { toast.error("No deposit address available for this coin yet."); return; }
              setGenerated({ coin: depCoin, address: r.address, amount: r.amount ?? 0 });
              toast.success("Deposit address generated");
            }}>Generate deposit address</Button>
            {generated && (
              <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-4 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Send exactly</span><span className="font-semibold">{generated.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })} {generated.coin}</span></div>
                <div className="break-all rounded bg-background/60 p-2 font-mono text-xs">{generated.address}</div>
                <Button variant="outline" size="sm" onClick={() => { void navigator.clipboard.writeText(generated.address); toast.success("Address copied"); }}>
                  <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy address
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="send" className="mt-6 max-w-md space-y-4">
            <div className="space-y-1.5">
              <Label>Coin</Label>
              <Select value={wdCoin} onValueChange={setWdCoin}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{COINS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Amount ({wdCoin})</Label><Input type="number" value={wdAmount} onChange={(e) => setWdAmount(Number(e.target.value))} /></div>
            <div className="space-y-1.5"><Label>Destination address</Label><Input value={wdAddress} onChange={(e) => setWdAddress(e.target.value)} placeholder="Paste external wallet address" /></div>
            <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
              const r = cryptoWithdrawRequest(wdCoin, wdAmount, wdAddress);
              if (!r.ok) { toast.error(r.error!); return; }
              setWdAddress("");
              toast.success("Withdrawal submitted for processing");
            }}>Send {wdCoin}</Button>
          </TabsContent>

          <TabsContent value="convert" className="mt-6 max-w-md space-y-4">
            <div className="space-y-1.5">
              <Label>Coin</Label>
              <Select value={swapCoin} onValueChange={setSwapCoin}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{COINS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Amount</Label><Input type="number" value={swapAmount} onChange={(e) => setSwapAmount(Number(e.target.value))} /></div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="outline" onClick={() => {
                const r = fundTradingFromCrypto(swapCoin, swapAmount);
                if (!r.ok) { toast.error(r.error!); return; }
                toast.success("Moved to trading balance");
              }}>{swapCoin} → Trading balance</Button>
              <Button variant="outline" onClick={() => {
                const r = withdrawTradingToCrypto(swapCoin, swapAmount);
                if (!r.ok) { toast.error(r.error!); return; }
                toast.success("Moved to crypto wallet");
              }}>Trading balance → {swapCoin}</Button>
            </div>
            <p className="text-xs text-muted-foreground">Converting to trading balance treats the amount as {swapCoin}; converting back treats it as USD.</p>
          </TabsContent>
        </Tabs>
      </Card>

      <Card className="glass-card p-6">
        <div className="mb-4 font-semibold">Crypto activity</div>
        <div className="space-y-2">
          {txs.length === 0 && <div className="py-8 text-center text-sm text-muted-foreground">No crypto activity yet</div>}
          {txs.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-lg border border-border/40 p-3 text-sm">
              <div>
                <div className="font-medium capitalize">{t.kind.replace(/_/g, " ")} · {t.coin}</div>
                <div className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">{t.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })} {t.coin}</div>
                <Badge variant="outline" className={t.status === "completed" ? "text-success" : t.status === "rejected" ? "text-destructive" : "text-warning"}>{t.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
