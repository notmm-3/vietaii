import { Card } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { FundingRequestCard } from "@/components/funding-request-card";

/** The signed-in member's own deposit or withdrawal requests with full submitted details. */
export function MyFundingRequests({ type }: { type: "deposit" | "withdrawal" }) {
  const user = useStore((s) => s.currentUser());
  const txs = useStore((s) => s.transactions);
  const list = txs.filter((t) => t.userId === user?.id && t.type === type).slice(0, 20);
  return (
    <Card className="glass-card p-4 md:p-6">
      <div className="mb-3 flex items-center justify-between">
        <div className="font-semibold">My {type === "deposit" ? "deposits" : "withdrawals"}</div>
        <span className="text-xs text-muted-foreground">{list.length} request{list.length === 1 ? "" : "s"}</span>
      </div>
      {list.length === 0
        ? <div className="py-6 text-center text-sm text-muted-foreground">No {type} requests yet.</div>
        : <div className="space-y-3">{list.map((t) => <FundingRequestCard key={t.id} t={t} />)}</div>}
    </Card>
  );
}
