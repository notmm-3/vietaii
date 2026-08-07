import { type ReactNode, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fmtUsd } from "@/lib/prices";
import { CheckCircle2, CreditCard, DollarSign, Info } from "lucide-react";

export const PAYMENT_METHODS = [
  { value: "wallet", label: "Wallet Balance" },
  { value: "btc", label: "Bitcoin (BTC)" },
  { value: "usdt", label: "USDT (TRC-20)" },
  { value: "eth", label: "Ethereum (ERC-20)" },
  { value: "bank", label: "Bank Transfer" },
];

export type PurchaseDialogProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  icon: ReactNode;
  title: string;
  subtitle: string;
  amountLabel: string;
  amountSuffix?: string;
  amount: number;
  onAmountChange: (n: number) => void;
  note?: string;
  rows?: Array<{ label: string; value: string; tone?: "success" | "warning" }>;
  confirmLabel: string;
  onConfirm: (method: string) => void;
  disabled?: boolean;
};

export function PurchaseDialog({
  open, onOpenChange, icon, title, subtitle, amountLabel, amountSuffix,
  amount, onAmountChange, note, rows = [], confirmLabel, onConfirm, disabled,
}: PurchaseDialogProps) {
  const [method, setMethod] = useState("wallet");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden border-border/70 bg-card p-0">
        <DialogHeader className="space-y-0 border-b border-border/60 p-5 pb-4 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl gradient-primary text-primary-foreground">
              {icon}
            </div>
            <div className="min-w-0">
              <DialogTitle className="font-[Space_Grotesk] text-xl font-bold leading-tight tracking-tight">{title}</DialogTitle>
              <DialogDescription className="truncate text-sm">{subtitle}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 p-5">
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-semibold">
              <CreditCard className="h-4 w-4 text-muted-foreground" /> Payment Method
            </Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="h-12 border-primary/60 bg-background/60 text-base focus:ring-primary">
                <SelectValue placeholder="Choose Payment Method" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-semibold">
              <DollarSign className="h-4 w-4 text-muted-foreground" /> {amountLabel}
            </Label>
            <div className="relative">
              <Input
                type="number"
                min={0}
                value={Number.isFinite(amount) ? amount : 0}
                onChange={(e) => onAmountChange(Number(e.target.value))}
                className="h-12 bg-background/60 pr-24 text-base font-semibold"
              />
              {amountSuffix && (
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  {amountSuffix}
                </span>
              )}
            </div>
            {note && (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Info className="h-3.5 w-3.5" /> {note}
              </p>
            )}
          </div>

          {rows.length > 0 && (
            <div className="space-y-2 rounded-xl border border-border/60 bg-muted/20 p-4 text-sm">
              {rows.map((r) => (
                <div key={r.label} className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">{r.label}</span>
                  <span className={`font-semibold ${r.tone === "success" ? "text-success" : r.tone === "warning" ? "text-warning" : ""}`}>{r.value}</span>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button variant="secondary" className="h-12 text-base" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              className="h-12 gradient-primary text-base font-semibold text-primary-foreground hover:opacity-90"
              disabled={disabled}
              onClick={() => onConfirm(method)}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" /> {confirmLabel}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export const money = fmtUsd;
