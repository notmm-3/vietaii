import { TrendingUp } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-primary shadow-[var(--shadow-glow)]">
        <TrendingUp className="h-5 w-5 text-primary-foreground" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-base font-bold tracking-tight">VIET AI</div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Professional Trading</div>
        </div>
      )}
    </div>
  );
}