import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { fmtUsd } from "@/lib/prices";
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
  const requestDeposit = useStore((s) => s.requestDeposit);
  const requestWithdrawal = useStore((s) => s.requestWithdrawal);
  const [dep, setDep] = useState(500);
  const [wd, setWd] = useState(100);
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
          <TabsContent value="deposit" className="mt-6 space-y-4 max-w-md">
            <Label>Amount (USD)</Label>
            <Input type="number" value={dep} onChange={(e) => setDep(Number(e.target.value))} />
            <div className="flex gap-2">{[100, 500, 1000, 5000].map((v) => <Button key={v} variant="outline" size="sm" onClick={() => setDep(v)}>${v}</Button>)}</div>
            <Button className="w-full gradient-primary text-primary-foreground" onClick={() => { requestDeposit(dep); toast.success("Deposit request submitted"); }}>Submit Deposit Request</Button>
          </TabsContent>
          <TabsContent value="withdraw" className="mt-6 space-y-4 max-w-md">
            <Label>Amount (USD)</Label>
            <Input type="number" value={wd} onChange={(e) => setWd(Number(e.target.value))} />
            <Button className="w-full gradient-primary text-primary-foreground" onClick={() => { const r = requestWithdrawal(wd); if (!r.ok) toast.error(r.error!); else toast.success("Withdrawal request submitted"); }}>Request Withdrawal</Button>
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
