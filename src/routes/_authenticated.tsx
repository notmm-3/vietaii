import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { TopBar } from "@/components/top-bar";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated")({ component: Layout });

function Layout() {
  const user = useStore((s) => s.currentUser());
  const tick = useStore((s) => s.tick);
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => { if (mounted && !user) navigate({ to: "/auth" }); }, [mounted, user, navigate]);
  useEffect(() => { if (!mounted) return; const t = setInterval(tick, 3000); return () => clearInterval(t); }, [mounted, tick]);

  if (!mounted || !user) return null;
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-1 flex-col">
          <TopBar />
          <main className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}