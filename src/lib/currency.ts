import { create } from "zustand";

/** Display-only currency conversion. Stored amounts stay in USD. */
type CurrencyState = {
  currency: string;
  rates: Record<string, number>;
  enabled: boolean;
  setCurrency: (c: string) => void;
  setRates: (enabled: boolean, rates: Record<string, number>) => void;
};

export const CURRENCY_KEY = "vietai-currency";

export const useCurrency = create<CurrencyState>((set) => ({
  currency: "USD",
  rates: {},
  enabled: false,
  setCurrency: (currency) => {
    try { localStorage.setItem(CURRENCY_KEY, currency); } catch { /* ignore */ }
    set({ currency });
  },
  setRates: (enabled, rates) => set({ enabled, rates }),
}));

/** Returns the active display currency and USD->currency rate (USD/1 when unavailable). */
export function activeFx(): { code: string; rate: number } {
  const s = useCurrency.getState();
  const rate = s.rates[s.currency];
  if (!s.enabled || s.currency === "USD" || !rate) return { code: "USD", rate: 1 };
  return { code: s.currency, rate };
}

export function convertUsd(n: number) {
  return n * activeFx().rate;
}
