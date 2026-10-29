import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { TradingViewTicker, TradingViewMini } from "@/components/tradingview";
import { Sparkline } from "@/components/mini-sparkline";
import { useCryptoPrices, fmtUsd } from "@/lib/prices";
import { loadCloudReviews } from "@/lib/reviews-cloud";
import { useStore } from "@/lib/store";
import {
  ShieldCheck, Zap, Bot, Copy, BarChart3, PieChart, Globe,
  ArrowRight, Check, Star, Users, Award, LineChart, Lock, Rocket, TrendingUp,
  Cpu, Menu, X, Building2, Layers, GraduationCap, Activity, Server, Mail, Fingerprint, FileCheck2,
} from "lucide-react";
import nycImg from "@/assets/home-hero-nyc.jpg";
import marketsImg from "@/assets/home-markets.jpg";
import dataCenterImg from "@/assets/home-datacenter.jpg";
import analystsImg from "@/assets/home-analysts.jpg";
import heroImg from "@/assets/hero-trading.jpg";
import miningImg from "@/assets/mining-farm.jpg";
import aiImg from "@/assets/ai-bots.jpg";
import copyImg from "@/assets/copy-traders.jpg";
import securityImg from "@/assets/security.jpg";
import signalsImg from "@/assets/signals-app.jpg";

function MobileNav() {
  const [open, setOpen] = useState(false);
  const links = [
    { label: "Markets", href: "#markets" },
    { label: "Features", href: "#features" },
    { label: "Mining", href: "#mining" },
    { label: "Plans", href: "#plans" },
    { label: "Reviews", to: "/reviews" },
    { label: "About", to: "/about" },
    { label: "Sign in", to: "/auth" },
    { label: "Get Started", to: "/auth", search: { mode: "register" } },
  ];

  return (
    <div className="md:hidden">
      <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label="Toggle menu">
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>
      {open && (
        <div className="fixed inset-x-0 top-14 z-50 border-b border-border/40 bg-background/95 backdrop-blur-xl px-4 py-4 shadow-lg">
          <div className="flex flex-col gap-3 text-sm">
            {links.map((l) =>
              l.to ? (
                <Link
                  key={l.label}
                  to={l.to}
                  search={l.search as any}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted"
                >
                  {l.label}
                </Link>
              ) : (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted"
                >
                  {l.label}
                </a>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}

//BODY
