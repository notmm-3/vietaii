import { useEffect, useRef } from "react";

export function TradingViewChart({
  symbol = "BINANCE:BTCUSDT",
  height = 460,
  onSymbolChange,
}: { symbol?: string; height?: number; onSymbolChange?: (symbol: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(onSymbolChange);
  cb.current = onSymbolChange;

  // The embedded widget posts a message whenever the user picks a different
  // market inside the chart — mirror it back so trading follows the chart pair.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (typeof e.origin === "string" && !e.origin.includes("tradingview.com")) return;
      let payload: unknown = e.data;
      if (typeof payload === "string") {
        try { payload = JSON.parse(payload); } catch { return; }
      }
      const p = payload as { name?: string; data?: { symbol?: string } } | null;
      const next = p?.data?.symbol;
      if (next && typeof next === "string") cb.current?.(next);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";
    const container = document.createElement("div");
    container.className = "tradingview-widget-container__widget";
    container.style.height = "100%";
    ref.current.appendChild(container);
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    s.type = "text/javascript";
    s.async = true;
    s.innerHTML = JSON.stringify({
      autosize: true, symbol, interval: "30", timezone: "Etc/UTC",
      theme: "dark", style: "1", locale: "en", enable_publishing: false,
      allow_symbol_change: true, hide_side_toolbar: false, backgroundColor: "rgba(15,23,42,1)",
      gridColor: "rgba(148,163,184,0.1)",
    });
    ref.current.appendChild(s);
  }, [symbol]);
  return <div ref={ref} className="tradingview-widget-container w-full overflow-hidden rounded-xl" style={{ height }} />;
}

export function TradingViewMini({ symbol = "BINANCE:BTCUSDT" }: { symbol?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
    s.async = true;
    s.innerHTML = JSON.stringify({
      symbol, width: "100%", height: "160", locale: "en", dateRange: "1D",
      colorTheme: "dark", isTransparent: true, autosize: false, largeChartUrl: "",
    });
    ref.current.appendChild(s);
  }, [symbol]);
  return <div ref={ref} className="tradingview-widget-container w-full" />;
}

export function TradingViewTicker() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    s.async = true;
    s.innerHTML = JSON.stringify({
      symbols: [
        { proName: "BINANCE:BTCUSDT", title: "BTC" },
        { proName: "BINANCE:ETHUSDT", title: "ETH" },
        { proName: "BINANCE:BNBUSDT", title: "BNB" },
        { proName: "BINANCE:SOLUSDT", title: "SOL" },
        { proName: "FX:EURUSD", title: "EUR/USD" },
        { proName: "FX:GBPUSD", title: "GBP/USD" },
      ],
      showSymbolLogo: true, colorTheme: "dark", isTransparent: true, displayMode: "adaptive", locale: "en",
    });
    ref.current.appendChild(s);
  }, []);
  return <div ref={ref} className="tradingview-widget-container w-full" />;
}