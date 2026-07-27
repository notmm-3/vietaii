import { useEffect, useState } from "react";

export type PriceInfo = { symbol: string; price: number; change24h: number };

const FALLBACK: Record<string, PriceInfo> = {
  bitcoin: { symbol: "BTC", price: 64820, change24h: 1.2 },
  ethereum: { symbol: "ETH", price: 1937, change24h: -0.4 },
  binancecoin: { symbol: "BNB", price: 592, change24h: 0.8 },
  solana: { symbol: "SOL", price: 148, change24h: 2.3 },
  ripple: { symbol: "XRP", price: 0.62, change24h: 1.1 },
  cardano: { symbol: "ADA", price: 0.44, change24h: -0.7 },
};

export function useCryptoPrices() {
  const [prices, setPrices] = useState<Record<string, PriceInfo>>(FALLBACK);

  useEffect(() => {
    let cancelled = false;
    const ids = Object.keys(FALLBACK).join(",");
    const fetchPrices = async () => {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        const next: Record<string, PriceInfo> = { ...FALLBACK };
        for (const key of Object.keys(FALLBACK)) {
          if (data[key]) {
            next[key] = { symbol: FALLBACK[key].symbol, price: data[key].usd, change24h: data[key].usd_24h_change ?? 0 };
          }
        }
        setPrices(next);
      } catch { /* keep fallback */ }
    };
    fetchPrices();
    const t = setInterval(fetchPrices, 60000);
    return () => { cancelled = true; clearInterval(t); };
  }, []);

  return prices;
}

export const fmtUsd = (n: number, digits = 2) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits, minimumFractionDigits: digits });

export const fmtNum = (n: number, digits = 2) =>
  n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits });