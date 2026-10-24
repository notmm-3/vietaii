import { useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, FileText, PieChart, BarChart3, Activity,
  Radio, Copy, Bot, Zap, ArrowDownToLine, ArrowUpFromLine,
  ArrowLeftRight, User, Users, LifeBuoy, LogOut, Shield,
  Cpu, Gem, Wallet as WalletIcon, TrendingUp, Fingerprint, TicketPercent, CircleDollarSign, Menu, X, Bitcoin, Trophy, ChevronRight, ChevronDown,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Logo } from "./logo";
import { useStore } from "@/lib/store";
import { cloudSignOut } from "@/lib/cloud";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { EARNING_GROUPS } from "@/lib/earning-groups";
import { useServerFn } from "@tanstack/react-start";
import { getMenuBadges } from "@/lib/admin-control.functions";
import { useMenuBadges } from "@/lib/menu-badges";

type RoutePath =
  | "/dashboard"
  | "/performance"
  | "/investment-plans"
  | "/portfolio"
  | "/live-markets"
  | "/deposit"
  | "/withdraw"
  | "/transfer"
  | "/earnings"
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
  | "/leaderboard"
  | "/kyc"
  | "/spin"
  | "/loans"
  | "/admin"
  | "/auth";

type Item = { title: string; url: RoutePath; icon: any; badge?: string; feature?: "cryptoWallet" | "spin" };

export const groups: { label: string; items: Item[] }[] = [
  { label: "Overview", items: [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    { title: "Account Statement", url: "/performance", icon: FileText },
  ]},
  { label: "Portfolio & Investments", items: [
    { title: "Investment Plans", url: "/investment-plans", icon: PieChart },
    { title: "My Portfolio", url: "/portfolio", icon: BarChart3 },
    { title: "Performance History", url: "/performance", icon: Activity },
    { title: "Earnings History", url: "/earnings", icon: TrendingUp },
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
    { title: "Wallet Overview", url: "/wallet", icon: WalletIcon },
    { title: "Deposit Funds", url: "/deposit", icon: ArrowDownToLine },
    { title: "Withdraw Funds", url: "/withdraw", icon: ArrowUpFromLine },
    { title: "Internal Transfer", url: "/transfer", icon: ArrowLeftRight },
    { title: "Crypto Vault", url: "/crypto-wallet", icon: Bitcoin, badge: "Web3", feature: "cryptoWallet" },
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
    { title: "Leaderboard", url: "/leaderboard", icon: Trophy, badge: "Top" },
    { title: "Spin & Win", url: "/spin", icon: TicketPercent, badge: "Win", feature: "spin" },
  ]},
  { label: "Support & Help", items: [
    { title: "Support Center", url: "/support", icon: LifeBuoy },
  ]},
];

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { currentUser, logout } = useStore();
  const featureEnabled = useStore((s) => s.featureEnabled);
  const user = currentUser();
  const isAdmin = user?.role === "admin";
  /** Navigate and, on phones, close the drawer so the chosen page is visible immediately. */
  const badgeData = useMenuBadges((s) => s.data);
  const setBadges = useMenuBadges((s) => s.set);
  const fetchBadges = useServerFn(getMenuBadges);
  useEffect(() => {
    (async () => {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data } = await supabase.auth.getSession();
      if (!data.session) return;
      try { setBadges(await fetchBadges()); } catch { /* keep defaults */ }
    })();
  }, [fetchBadges, setBadges]);
  const badgeFor = (i: Item) => badgeData?.items && i.title in badgeData.items ? badgeData.items[i.title] : i.badge;
  const [earnOpen, setEarnOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const isGroupOpen = (label: string, items: Item[]) => openGroups[label] ?? items.some((i) => i.url === pathname);
  const toggleGroup = (label: string, items: Item[]) => setOpenGroups((o) => ({ ...o, [label]: !isGroupOpen(label, items) }));
  const activeGroup = useRouterState({ select: (s) => (s.location.search as { group?: string }).group });
  const [panel, setPanel] = useState<string | null>(null);
  const flyout = !isMobile && !collapsed;
  useEffect(() => { if (collapsed) setPanel(null); }, [collapsed]);
  const go = (to: RoutePath) => { setPanel(null); if (to === "/earnings") setEarnOpen(true); navigate({ to } as never); if (isMobile) setOpenMobile(false); };

  const panelGroup = groups.find((g) => g.label === panel);
  const panelItems = panelGroup ? panelGroup.items.filter((i) => !i.feature || featureEnabled(i.feature, user?.id)) : [];
  const flyoutPanel = flyout && (
    <div
      aria-hidden={!panel}
      className={`fixed inset-y-0 z-[9] hidden w-60 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-xl transition-transform duration-300 ease-out md:flex ${panel ? "translate-x-0" : "-translate-x-full pointer-events-none"}`}
      style={{ left: "var(--sidebar-width)" }}
    >
      <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-3">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-sidebar-foreground/70">{panelGroup?.label}</span>
        <button type="button" aria-label="Close menu" onClick={() => setPanel(null)} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-sidebar-accent">
          <ChevronRight className="h-4 w-4 rotate-180" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        <SidebarMenu>
          {panelItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton isActive={pathname === item.url} onClick={() => go(item.url)}>
                <item.icon className="h-4 w-4" />
                <span className="flex-1">{item.title}</span>
                {badgeFor(item) && <Badge className={`ml-auto h-5 gradient-primary text-primary-foreground text-[10px] px-2${badgeData?.glitter ? " tag-glitter" : ""}`}>{badgeFor(item)}</Badge>}
              </SidebarMenuButton>
              {item.url === "/earnings" && (
                <>
                  <button type="button" aria-label="Expand earnings menu" onClick={() => setEarnOpen((o) => !o)}
                    className="absolute right-1 top-1.5 flex h-5 w-5 items-center justify-center rounded-md hover:bg-sidebar-accent">
                    <ChevronRight className={`h-4 w-4 transition-transform ${earnOpen ? "rotate-90" : ""}`} />
                  </button>
                  {earnOpen && (
                    <SidebarMenuSub>
                      {EARNING_GROUPS.map((eg) => (
                        <SidebarMenuSubItem key={eg}>
                          <SidebarMenuSubButton asChild isActive={pathname === "/earnings" && (activeGroup ?? "All") === eg}>
                            <button type="button" className="w-full" onClick={() => { setPanel(null); navigate({ to: "/earnings", search: { group: eg === "All" ? undefined : eg } }); }}>
                              <span>{eg}</span>
                            </button>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  )}
                </>
              )}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </div>
    </div>
  );

  return (
    <>
    {flyoutPanel}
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
            {!collapsed && (
              <SidebarGroupLabel asChild className="text-[10px] uppercase tracking-widest">
                <button type="button" aria-expanded={flyout ? panel === g.label : isGroupOpen(g.label, items)} onClick={(e) => { if (flyout && (e.target as HTMLElement).closest("[data-flyout]")) setPanel((p) => p === g.label ? null : g.label); else toggleGroup(g.label, items); }} className={`flex w-full items-center justify-between rounded-md hover:text-sidebar-foreground ${flyout && (panel === g.label || items.some((i) => i.url === pathname)) ? "text-sidebar-foreground" : ""}`}>
                  <span>{g.label}</span>
                  {flyout
                    ? <span className="flex items-center gap-1"><ChevronDown className={`h-3.5 w-3.5 transition-transform ${isGroupOpen(g.label, items) ? "" : "-rotate-90"}`} /><span data-flyout title="Open side panel" className="flex h-5 w-5 items-center justify-center rounded hover:bg-sidebar-accent"><ChevronRight className={`h-3.5 w-3.5 transition-transform ${panel === g.label ? "rotate-180" : ""}`} /></span></span>
                    : <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isGroupOpen(g.label, items) ? "" : "-rotate-90"}`} />}
                </button>
              </SidebarGroupLabel>
            )}
            {(collapsed || isGroupOpen(g.label, items)) && <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => {
                  const active = pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        isActive={active}
                        title={item.title}
                        onClick={() => go(item.url)}
                      >
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span className="flex-1">{item.title}</span>}
                        {!collapsed && badgeFor(item) && (
                          <Badge className={`ml-auto h-5 gradient-primary text-primary-foreground text-[10px] px-2${badgeData?.glitter ? " tag-glitter" : ""}`}>{badgeFor(item)}</Badge>
                        )}
                      </SidebarMenuButton>
                      {item.url === "/earnings" && !collapsed && (
                        <>
                          <button type="button" aria-label="Expand earnings menu" onClick={() => setEarnOpen((o) => !o)}
                            className="absolute right-1 top-1.5 flex h-5 w-5 items-center justify-center rounded-md text-sidebar-foreground hover:bg-sidebar-accent">
                            <ChevronRight className={`h-4 w-4 transition-transform ${earnOpen ? "rotate-90" : ""}`} />
                          </button>
                          {earnOpen && (
                            <SidebarMenuSub>
                              {EARNING_GROUPS.map((g) => (
                                <SidebarMenuSubItem key={g}>
                                  <SidebarMenuSubButton asChild isActive={pathname === "/earnings" && (activeGroup ?? "All") === g}>
                                    <button type="button" className="w-full" onClick={() => { navigate({ to: "/earnings", search: { group: g === "All" ? undefined : g } }); if (isMobile) setOpenMobile(false); }}>
                                      <span>{g}</span>
                                    </button>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          )}
                        </>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>}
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
                    onClick={() => go("/admin")}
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
            onClick={() => go("/admin")}
            className="bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
            title="Switch to Admin Panel"
          >
            <Shield className="h-4 w-4" />
            {!collapsed && <span>Switch to Admin Panel</span>}
          </SidebarMenuButton>
        )}
        <SidebarMenuButton
          onClick={() => { void cloudSignOut(); logout(); toast.success("Signed out"); go("/auth"); }}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          title="Sign Out"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span>Sign Out</span>}
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
    </>
  );
}