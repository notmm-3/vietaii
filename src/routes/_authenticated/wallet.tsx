import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore, COINS, NETWORKS, COIN_RATES } from "@/lib/store";
import { DepositAddressPanel } from "@/components/deposit-address-panel";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CoinIcon } from "@/components/coin-icon";
import { fmtUsd, useLiveRates } from "@/lib/prices";
import { toast } from "sonner";
import { ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, Wallet as WalletIcon } from "lucide-react";

export const Route = createFileRoute("/_authenticated/wallet")({
  head: () => ({ meta: [
    { title: "Wallet — VIET AI" },
    { name: "description", content: "Manage deposits, withdrawals, and internal transfers." },
    { property: "og:title", content: "Wallet — VIET AI" },
    { property: "og:description", content: "Manage your VIET AI wallet." },
  ]}),
  component: Page,
});

function Page() {
  const user = useStore((s) => s.currentUser())!;
  const wallet = useStore((s) => s.wallets[user.id]);
  const transactions = useStore((s) => s.transactions);
  const txs = transactions.filter((t) => t.userId === user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Wallet</h1>
        <p className="text-sm text-muted-foreground">Deposit, withdraw, and transfer funds.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="glass-card p-4 md:col-span-2"><div className="flex items-center gap-3"><WalletIcon className="h-6 w-6 text-primary" /><div><div className="text-xs text-muted-foreground">Available Balance</div><div className="font-[Space_Grotesk] text-2xl font-bold gradient-text">{fmtUsd(wallet?.balance ?? 0)}</div></div></div></Card>
        <Card className="glass-card p-4"><div className="text-xs text-muted-foreground">Total Deposits</div><div className="mt-1 text-xl font-bold">{fmtUsd(wallet?.totalDeposit ?? 0)}</div></Card>
        <Card className="glass-card p-4"><div className="text-xs text-muted-foreground">Total Withdrawals</div><div className="mt-1 text-xl font-bold">{fmtUsd(wallet?.totalWithdrawal ?? 0)}</div></Card>
      </div>

      <Card className="glass-card p-6">
        <Tabs defaultValue="deposit">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="deposit"><ArrowDownToLine className="mr-1.5 h-4 w-4" /> Deposit</TabsTrigger>
            <TabsTrigger value="withdraw"><ArrowUpFromLine className="mr-1.5 h-4 w-4" /> Withdraw</TabsTrigger>
            <TabsTrigger value="transfer"><ArrowLeftRight className="mr-1.5 h-4 w-4" /> Transfer</TabsTrigger>
          </TabsList>
          <TabsContent value="deposit" className="mt-6">
            <DepositAddressPanel />
          </TabsContent>
          <TabsContent value="withdraw" className="mt-6 max-w-md">
            <WithdrawPanel />
          </TabsContent>
          <TabsContent value="transfer" className="mt-6 max-w-md space-y-4">
            <TransferPanel />
          </TabsContent>
        </Tabs>
      </Card>

      <Card className="glass-card p-6">
        <div className="mb-4 font-semibold">Transaction History</div>
        <div className="space-y-2">
          {txs.length === 0 && <div className="py-8 text-center text-sm text-muted-foreground">No transactions yet</div>}
          {txs.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-lg border border-border/40 p-3 text-sm">
              <div><div className="font-medium capitalize">{t.type}</div><div className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleString()}</div></div>
              <div className="text-right"><div className="font-semibold">{fmtUsd(t.amount)}</div><Badge variant="outline" className={t.status === "approved" ? "text-success" : t.status === "rejected" ? "text-destructive" : "text-warning"}>{t.status}</Badge></div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
const WEB3_ID = "__web3_wallet";

function Web3FundPanel() {
  const user = useStore((s) => s.currentUser())!;
  const wallet = useStore((s) => s.wallets[user.id]);
  const withdrawToCrypto = useStore((s) => s.withdrawTradingToCrypto);
  const rates = useLiveRates(COIN_RATES);
  const [open, setOpen] = useState(false);
  const [coin, setCoin] = useState<string | null>(null);
  const [amount, setAmount] = useState(100);
  const rate = coin ? (rates[coin] ?? COIN_RATES[coin] ?? 0) : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-sm">
        Move money from your trading balance ({fmtUsd(wallet?.balance ?? 0)}) into your in-app Web3 crypto wallet. Transfers settle instantly at the live market rate.
      </div>
      <Button className="w-full gradient-primary text-primary-foreground" onClick={() => setOpen(true)}>
        Choose a crypto to fund
      </Button>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setCoin(null); }}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{coin ? `Fund ${coin}` : "Select a cryptocurrency"}</DialogTitle>
          </DialogHeader>
          {!coin ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {COINS.map((c) => (
                <button
                  key={c}
                  onClick={() => setCoin(c)}
                  className="flex items-center gap-2 rounded-lg border border-border/60 p-3 text-left text-sm transition-colors hover:border-primary/50 hover:bg-muted/40"
                >
                  <CoinIcon symbol={c} className="h-6 w-6" />
                  <div>
                    <div className="font-semibold">{c}</div>
                    <div className="text-[11px] text-muted-foreground">{fmtUsd(rates[c] ?? COIN_RATES[c] ?? 0, 2)}</div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-lg border border-border/60 p-3">
                <CoinIcon symbol={coin} className="h-8 w-8" />
                <div>
                  <div className="font-semibold">{coin}</div>
                  <div className="text-xs text-muted-foreground">Live rate {fmtUsd(rate)}</div>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Amount (USD)</Label>
                <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
              </div>
              <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">You receive</span><span className="font-semibold">{rate ? (amount / rate).toFixed(6) : "0"} {coin}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Available balance</span><span className="font-semibold">{fmtUsd(wallet?.balance ?? 0)}</span></div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setCoin(null)}>Back</Button>
                <Button
                  className="flex-1 gradient-primary text-primary-foreground"
                  onClick={() => {
                    const r = withdrawToCrypto(coin, amount);
                    if (!r.ok) { toast.error(r.error!); return; }
                    toast.success(`Funded your ${coin} wallet with ${fmtUsd(amount)}`);
                    setOpen(false); setCoin(null);
                  }}
                >
                  Confirm transfer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function WithdrawPanel() {
  const methods = useStore((s) => s.settings.withdrawalMethods);
  const requestWithdrawal = useStore((s) => s.requestWithdrawal);
  const active = methods.filter((m) => m.active);
  const [methodId, setMethodId] = useState(active[0]?.id ?? WEB3_ID);
  const [amount, setAmount] = useState(100);
  const [values, setValues] = useState<Record<string, string>>({});
  const method = methodId === WEB3_ID ? undefined : (active.find((m) => m.id === methodId) ?? active[0]);

  const selector = (
    <div className="space-y-1.5">
      <Label>Withdrawal method</Label>
      <Select value={method?.id ?? WEB3_ID} onValueChange={(v) => { setMethodId(v); setValues({}); }}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          {active.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
          <SelectItem value={WEB3_ID}>Crypto Wallet (Web3)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  if (!method) return <div className="space-y-4">{selector}<Web3FundPanel /></div>;

  return (
    <div className="space-y-4">
      {selector}
      <div className="space-y-1.5"><Label>Amount (USD)</Label><Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></div>
      <div className="grid gap-3">
        {method.fields.map((f) => {
          if (f === "Coin") {
            return (
              <div key={f} className="space-y-1.5">
                <Label>Coin</Label>
                <Select value={values["Coin"] ?? ""} onValueChange={(v) => setValues({ ...values, Coin: v, Network: NETWORKS[v]?.[0] ?? "" })}>
                  <SelectTrigger><SelectValue placeholder="Select a coin" /></SelectTrigger>
                  <SelectContent>{COINS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            );
          }
          if (f === "Network") {
            const nets = NETWORKS[values["Coin"] ?? ""] ?? [];
            return (
              <div key={f} className="space-y-1.5">
                <Label>Network</Label>
                <Select value={values["Network"] ?? ""} onValueChange={(v) => setValues({ ...values, Network: v })} disabled={!nets.length}>
                  <SelectTrigger><SelectValue placeholder={nets.length ? "Select a network" : "Select a coin first"} /></SelectTrigger>
                  <SelectContent>{nets.map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            );
          }
          return (
            <div key={f} className="space-y-1.5">
              <Label>{f}</Label>
              <Input value={values[f] ?? ""} onChange={(e) => setValues({ ...values, [f]: e.target.value })} placeholder={f} />
            </div>
          );
        })}
      </div>
      <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
        const missing = method.fields.filter((f) => !(values[f] ?? "").trim());
        if (missing.length) { toast.error(`Please fill in: ${missing.join(", ")}`); return; }
        const details = method.fields.map((f) => `${f}: ${values[f]}`).join(" • ");
        const r = requestWithdrawal(amount, method.name, details);
        if (!r.ok) { toast.error(r.error!); return; }
        setValues({});
        toast.success("Withdrawal request submitted");
      }}>Request Withdrawal</Button>
      <p className="text-xs text-muted-foreground">Withdrawals are reviewed by our payments team before payout.</p>
    </div>
  );
}

function TransferPanel() {
  const settings = useStore((s) => s.settings);
  const transferFunds = useStore((s) => s.transferFunds);
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState(100);
  const fee = Math.max(0, amount) * (settings.transferFeePct / 100) + settings.transferFeeFlat;
  return (
    <>
      <div><Label>Recipient email</Label><Input type="email" placeholder="user@example.com" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div><Label>Amount (USD)</Label><Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></div>
      <div className="space-y-1 rounded-lg border border-border/60 bg-muted/30 p-3 text-sm">
        <div className="flex justify-between"><span className="text-muted-foreground">Recipient receives</span><span className="font-semibold">{fmtUsd(Math.max(0, amount))}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Processing fee ({settings.transferFeePct}% + {fmtUsd(settings.transferFeeFlat)})</span><span className="font-semibold text-warning">{fmtUsd(fee)}</span></div>
        <div className="flex justify-between border-t border-border/50 pt-1"><span className="text-muted-foreground">Total debited from you</span><span className="font-semibold">{fmtUsd(Math.max(0, amount) + fee)}</span></div>
      </div>
      <p className="text-xs text-muted-foreground">The sender pays the processing fee. Transfers between VIET AI accounts settle instantly.</p>
      <Button className="w-full gradient-primary text-primary-foreground" onClick={() => {
        const r = transferFunds(email, amount);
        if (!r.ok) { toast.error(r.error!); return; }
        toast.success(`Sent ${fmtUsd(amount)} to ${email} (fee ${fmtUsd(r.fee ?? 0)})`);
        setEmail("");
      }}>Send Transfer</Button>
    </>
  );
}
