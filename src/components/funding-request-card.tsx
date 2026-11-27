import type { ReactNode } from "react";
import { ArrowDownToLine, ArrowUpFromLine, CalendarClock, Copy, Hash, Mail, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { fmtUsd } from "@/lib/prices";
import type { Transaction } from "@/lib/store";

/** Splits "Field: value • Field: value" (withdrawal forms) or a bare address into labelled rows. */
export function parseFundingDetails(t: Pick<Transaction, "type" | "details">): { label: string; value: string }[] {
  const raw = (t.details ?? "").trim();
  if (!raw) return [];
  const parts = raw.split(" • ").map((p) => p.trim()).filter(Boolean);
  const rows = parts.map((p) => {
    const i = p.indexOf(":");
    if (i > 0 && i < 40) return { label: p.slice(0, i).trim(), value: p.slice(i + 1).trim() };
    return { label: t.type === "deposit" ? "Deposit address" : "Details", value: p };
  });
  return rows;
}

const statusClass = (s: Transaction["status"]) =>
  s === "approved" ? "border-success/40 bg-success/10 text-success"
  : s === "rejected" ? "border-destructive/40 bg-destructive/10 text-destructive"
  : "border-warning/40 bg-warning/10 text-warning";

function Field({ label, value, mono, copy }: { label: string; value: string; mono?: boolean; copy?: boolean }) {
  return (
    <div className="min-w-0 rounded-lg border border-border/40 bg-muted/30 px-3 py-2">
      <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-0.5 flex items-start gap-1.5">
        <span className={`min-w-0 flex-1 break-all text-sm ${mono ? "font-mono text-xs" : "font-medium"}`}>{value || "—"}</span>
        {copy && value && (
          <button type="button" aria-label={`Copy ${label}`} className="shrink-0 text-muted-foreground hover:text-foreground"
            onClick={() => { void navigator.clipboard?.writeText(value); toast.success(`${label} copied`); }}>
            <Copy className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export function FundingRequestCard({ t, user, actions }: {
  t: Transaction;
  user?: { fullName?: string; email?: string; phone?: string } | undefined;
  actions?: ReactNode;
}) {
  const isDeposit = t.type === "deposit";
  const Icon = isDeposit ? ArrowDownToLine : ArrowUpFromLine;
  const fee = t.fee ?? 0;
  const date = new Date(t.createdAt);
  const details = parseFundingDetails(t);
  return (
    <div className="overflow-hidden rounded-xl border border-border/50 bg-card/60">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isDeposit ? "bg-success/15 text-success" : "bg-primary/15 text-primary"}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-semibold capitalize">{t.type} request</div>
            <div className="text-xs text-muted-foreground">{t.method || "Method not specified"}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-lg font-bold">{fmtUsd(t.amount)}</div>
            {fee > 0 && <div className="text-[11px] text-muted-foreground">Net {fmtUsd(t.amount - fee)}</div>}
          </div>
          <Badge variant="outline" className={`capitalize ${statusClass(t.status)}`}>{t.status}</Badge>
        </div>
      </div>
      <div className="space-y-3 p-4">
        {user && (
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><UserIcon className="h-3.5 w-3.5" />{user.fullName || "Unnamed member"}</span>
            {user.email && <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{user.email}</span>}
            {user.phone && <span>{user.phone}</span>}
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Date" value={date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })} />
          <Field label="Time" value={date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" })} />
          <Field label={isDeposit ? "Payment method" : "Withdrawal method"} value={t.method ?? ""} />
          <Field label="Fee" value={fee > 0 ? fmtUsd(fee) : "None"} />
        </div>
        {details.length > 0 && (
          <div>
            <div className="mb-1.5 text-xs font-semibold text-muted-foreground">{isDeposit ? "Payment information" : "Payout information submitted"}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {details.map((d, i) => <Field key={`${d.label}-${i}`} label={d.label} value={d.value} mono={d.value.length > 24} copy />)}
            </div>
          </div>
        )}
        {(t.note || t.source) && (
          <div className="text-xs text-muted-foreground">{t.note}{t.note && t.source ? " · " : ""}{t.source ? `Source: ${t.source}` : ""}</div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-3">
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1"><Hash className="h-3 w-3" />Ref {t.id.slice(0, 8).toUpperCase()}</span>
            <span className="flex items-center gap-1"><CalendarClock className="h-3 w-3" />{date.toLocaleString()}</span>
          </div>
          {actions}
        </div>
      </div>
    </div>
  );
}
