import { useEffect, type ReactNode } from "react";
import { useCurrency, CURRENCY_KEY } from "@/lib/currency";
import { getFxRates } from "@/lib/fx.functions";

/** Loads rates + saved currency after hydration; remounts children when the display currency changes. */
export function CurrencySync({ children }: { children: ReactNode }) {
  const currency = useCurrency((s) => s.currency);
  const enabled = useCurrency((s) => s.enabled);
  const hasRate = useCurrency((s) => !!s.rates[s.currency]);

  useEffect(() => {
    try { const c = localStorage.getItem(CURRENCY_KEY); if (c) useCurrency.setState({ currency: c }); } catch { /* ignore */ }
    const load = () => getFxRates().then((r) => useCurrency.getState().setRates(r.enabled, r.rates)).catch(() => {});
    load();
    const t = setInterval(load, 60 * 60_000);
    return () => clearInterval(t);
  }, []);

  const key = enabled && hasRate ? currency : "USD";
  return <div key={key} className="contents">{children}</div>;
}
