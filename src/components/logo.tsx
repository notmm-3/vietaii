import logoAsset from "@/assets/vietoption-logo.png.asset.json";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <img
        src={logoAsset.url}
        alt="VietOption logo"
        className={compact ? "h-9 w-9 object-contain" : "h-9 w-auto object-contain"}
        width={140}
        height={36}
      />
      {!compact && (
        <span className="sr-only">VietOption — Professional Trading</span>
      )}
    </div>
  );
}
