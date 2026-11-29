import { createFileRoute } from "@tanstack/react-router";
import { ActivityFeed } from "@/components/activity-feed";

export const Route = createFileRoute("/_authenticated/activity")({
  head: () => ({ meta: [
    { title: "Account Activity — VIET AI" },
    { name: "description", content: "Review your VIET AI sign-ins and account activity from every signed-in device." },
    { property: "og:title", content: "Account Activity — VIET AI" },
    { property: "og:description", content: "Review your account activity across devices." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ActivityPage,
});

function ActivityPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-[Space_Grotesk] text-2xl font-bold md:text-3xl">Account Activity</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your cloud-saved sign-ins and transactions from every device.</p>
      </div>
      <ActivityFeed />
    </div>
  );
}
