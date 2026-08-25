import { useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, FileText, PieChart, BarChart3, Activity,
  Radio, Copy, Bot, Zap, ArrowDownToLine, ArrowUpFromLine,
  ArrowLeftRight, User, Users, LifeBuoy, LogOut, Shield,
  Cpu, Gem, Fingerprint, TicketPercent, CircleDollarSign, Menu, X, Bitcoin,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Logo } from "./logo";
import { useStore } from "@/lib/store";
import { cloudSignOut } from "@/lib/cloud";
import { toast } from "sonner";
import { useState } from "react";

type RoutePath =
  | "/dashboard"
  | "/performance"
  | "/investment-plans"
  | "/portfolio"
  | "/live-markets"
  | "/copy-trading"
  | "/ai-bots"
  | "/mining"
  | "/gold-mining"
  | "/reviews"
  | "/signals"
  | "/wallet"
  | "/crypto-wallet"
  | "/profile"
  | "/referrals"
  | "/support"
  | "/kyc"
  | "/spin"
  | "/loans"
  | "/admin"
  | "/auth";

type Item = { title: string; url: RoutePath; icon: any; badge?: string; feature?: "cryptoWallet" | "spin" };

const groups: { label: string; items: Item[] }[] = [
  { label: "Overview", items: [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    { title: "Account Statement", url: "/performance", icon: FileText },
  ]},
  { label: "Portfolio & Investments", items: [
    { title: "Investment Plans", url: "/investment-plans", icon: PieChart },
    { title: "My Portfolio", url: "/portfolio", icon: BarChart3 },
    { title: "Performance History", url: "/performance", icon: Activity },
  ]},
  { label: "Trading & Markets", items: [
    { title: "Live Markets", url: "/live-markets", icon: Radio, badge: "Live" },
    { title: "Copy Trading", url: "/copy-trading", icon: Copy, badge: "Pro" },
    { title: "AI Trading Bots", url: "/ai-bots", icon: Bot, badge: "AI" },
    { title: "Mining", url: "/mining", icon: Cpu, badge: "New" },
    { title: "Gold Mining", url: "/gold-mining", icon: Gem, badge: "Gold" },
  ]},
  { label: "Market Intelligence", items: [
    { title: "Premium Signals", url: "/signals", icon: Zap, badge: "Premium" },
  ]},
  { label: "Wallet & Funds", items: [
    { title: "Deposit Funds", url: "/wallet", icon: ArrowDownToLine },
    { title: "Withdraw Funds", url: "/wallet", icon: ArrowUpFromLine },
    { title: "Internal Transfer", url: "/wallet", icon: ArrowLeftRight },
    { title: "Crypto Wallet", url: "/crypto-wallet", icon: Bitcoin, badge: "Web3", feature: "cryptoWallet" },
  ]},
  { label: "Credit & Financing", items: [
    { title: "Trading Loans", url: "/loans", icon: CircleDollarSign, badge: "Loan" },
  ]},
  { label: "Account Management", items: [
    { title: "Profile Settings", url: "/profile", icon: User },
    { title: "KYC Verification", url: "/kyc", icon: Fingerprint, badge: "ID" },
  ]},
  { label: "Growth & Rewards", items: [
    { title: "Referral Program", url: "/referrals", icon: Users, badge: "5%" },
    { title: "Spin & Win", url: "/spin", icon: TicketPercent, badge: "Win", feature: "spin" },
  ]},
  { label: "Support & Help", items: [
    { title: "Support Center", url: "/support", icon: LifeBuoy },
  ]},
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { currentUser, logout } = useStore();
  const featureEnabled = useStore((s) => s.featureEnabled);
  const user = currentUser();
  const isAdmin = user?.role === "admin";

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-3">
        <div className="flex items-center justify-between">
          <Logo compact={collapsed} />
          {!collapsed && <Badge className="bg-success/20 text-success border-success/30" variant="outline">● LIVE</Badge>}
        </div>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((g) => {
          const items = g.items.filter((i) => !i.feature || featureEnabled(i.feature, user?.id));
          if (items.length === 0) return null;
          return (
          <SidebarGroup key={g.label}>
            {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-widest">{g.label}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => {
                  const active = pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        isActive={active}
                        title={item.title}
                        onClick={() => navigate({ to: item.url })}
                      >
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span className="flex-1">{item.title}</span>}
                        {!collapsed && item.badge && (
                          <Badge className="ml-auto h-5 gradient-primary text-primary-foreground text-[10px] px-2">{item.badge}</Badge>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          );
        })}
        {isAdmin && (
          <SidebarGroup>
            {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-primary">Admin</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname.startsWith("/admin")}
                    title="Admin Panel"
                    onClick={() => navigate({ to: "/admin" })}
                  >
                    <Shield className="h-4 w-4" />
                    {!collapsed && <span>Admin Panel</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="p-3">
        {isAdmin && (
          <SidebarMenuButton
            onClick={() => navigate({ to: "/admin" })}
            className="bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
            title="Switch to Admin Panel"
          >
            <Shield className="h-4 w-4" />
            {!collapsed && <span>Switch to Admin Panel</span>}
          </SidebarMenuButton>
        )}
        <SidebarMenuButton
          onClick={() => { void cloudSignOut(); logout(); toast.success("Signed out"); navigate({ to: "/auth" }); }}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          title="Sign Out"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span>Sign Out</span>}
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}