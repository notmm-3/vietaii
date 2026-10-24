import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useCurrency, currencyInfo } from "@/lib/currency";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const COMMON = ["USD", "EUR", "INR", "BSD", "GBP", "CAD", "AUD", "NGN", "ZAR", "AED", "JPY", "CHF", "CNY", "BRL", "MXN", "GHS", "KES"];

/** Profile Settings → Preferred Account Currency (display only; saved to the account). */
export function CurrencyPreference() {
  const { currency, rates, enabled, setCurrency } = useCurrency();
  const [pick, setPick] = useState(currency);
  const [q, setQ] = useState("");
  const [saving, setSaving] = useState(false);
  const list = useMemo(() => {
    const all = Object.keys(rates).sort();
    const ordered = [...COMMON.filter((c) => rates[c]), ...all.filter((c) => !COMMON.includes(c))];
    const s = q.trim().toLowerCase();
    return ordered.map((c) => ({ code: c, ...currencyInfo(c) })).filter((c) => !s || c.code.toLowerCase().includes(s) || c.name.toLowerCase().includes(s));
  }, [rates, q]);

  if (!enabled || !Object.keys(rates).length) return null;
  const cur = currencyInfo(currency);

  const save = async () => {
    setSaving(true);
    setCurrency(pick);
    const { error } = await supabase.auth.updateUser({ data: { preferred_currency: pick } });
    setSaving(false);
    if (error) toast.error("Saved on this device only — could not save to your account");
    else toast.success(`Amounts will now show in ${pick}`);
  };

  return (
    <Card className="glass-card space-y-4 p-6">
      <div>
        <div className="font-semibold">Preferred Account Currency</div>
        <p className="text-xs text-muted-foreground">Current: {cur.flag} {currency} — {cur.name}. Amounts are shown converted for reference; your balances and payments stay in their original currency.</p>
      </div>
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search currency (e.g. INR, Euro)" />
      <div className="max-h-64 overflow-y-auto rounded-md border border-border">
        {list.map((c) => (
          <button key={c.code} type="button" onClick={() => setPick(c.code)}
            className={cn("flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted", pick === c.code && "bg-primary/10 font-medium")}>
            <span className="w-6">{c.flag}</span><span className="w-12 font-mono">{c.code}</span><span className="flex-1 truncate">{c.name}</span><span className="text-muted-foreground">{c.symbol}</span>
          </button>
        ))}
        {!list.length && <div className="p-3 text-sm text-muted-foreground">No currency found</div>}
      </div>
      <Button disabled={saving || pick === currency} onClick={save} className="gradient-primary text-primary-foreground">Save preference</Button>
    </Card>
  );
}
