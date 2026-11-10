import { ActivityLogger } from "@/components/activity-feed";
import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { TopBar } from "@/components/top-bar";
import { AdminShell } from "@/components/admin-shell";
import { useStore } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";
import { useMenuBadges } from "@/lib/menu-badges";

export const Route = createFileRoute("/_authenticated")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: Layout,
});

function Layout() {
  const user = useStore((s) => s.currentUser());
  const tick = useStore((s) => s.tick);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hideHeaders = useMenuBadges((s) => !!s.data?.hideHeaders);
  const [mounted, setMounted] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setHasSession(!!data.session));
  }, []);

  useEffect(() => {
    if (mounted && hasSession === false && !user) navigate({ to: "/auth" });
  }, [mounted, hasSession, user, navigate]);
  useEffect(() => { if (!mounted) return; const t = setInterval(tick, 3000); return () => clearInterval(t); }, [mounted, tick]);

  if (!mounted || hasSession === null) return null;
  if (!user)
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading your account…
      </div>
    );

  if (pathname.startsWith("/admin") && user.role === "admin") {
    return (
      <AdminShell>
        <ActivityLogger />
        <Outlet />
      </AdminShell>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full min-w-0">
        <AppSidebar />
        <SidebarInset className="flex flex-1 flex-col">
          <TopBar />
          <ActivityLogger />
          <main className={`app-page-content${hideHeaders ? " hide-page-headers" : ""} w-full min-w-0 flex-1 px-3 py-4 md:p-6`}>
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}