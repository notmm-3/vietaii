import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { DEFAULT_FX, getFxAdmin, saveFxAdmin, testFxAdmin, type FxConfig } from "@/lib/fx.functions";

export function ExchangeRatesTab() {
  const load = useServerFn(getFxAdmin);
  const save = useServerFn(saveFxAdmin);
  const test = useServerFn(testFxAdmin);
  const [cfg, setCfg] = useState<FxConfig>(DEFAULT_FX);
  const [key, setKey] = useState("");
  const [st, setSt] = useState<Awaited<ReturnType<typeof getFxAdmin>> | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = () => load().then((r) => { setCfg(r.config); setSt(r); }).catch((e) => toast.error(e.message));
  useEffect(() => { reload(); }, []);

  const run = async (fn: () => Promise<void>) => { setBusy(true); try { await fn(); } catch (e: any) { toast.error(e.message); } finally { setBusy(false); } };
  const onSave = () => run(async () => { await save({ data: { config: cfg, apiKey: key || undefined } }); setKey(""); toast.success("Exchange rate settings saved"); await reload(); });
  const onTest = () => run(async () => {
    const r = await test({ data: { apiKey: key || undefined } });
    if (r.ok) toast.success(`Key works — ${r.count} currencies. 1 USD = ${r.sample.EUR ?? "?"} EUR, ${r.sample.GBP ?? "?"} GBP`);
    else toast.error(r.error || "Test failed");
    await reload();
  });

  return (
    <Card className="glass-card max-w-2xl space-y-5 p-5">
      <div className="flex items-center justify-between gap-3">
        <div><div className="font-semibold">Exchange Rates</div><div className="text-xs text-muted-foreground">Lets members show amounts in their own currency (ExchangeRate-API).</div></div>
        <label className="flex items-center gap-2 text-sm">{cfg.enabled ? "On" : "Off"}<Switch checked={cfg.enabled} onCheckedChange={(v) => setCfg({ ...cfg, enabled: v })} /></label>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <Badge variant="outline">{st?.hasKey ? "API key saved" : "No API key"}</Badge>
        <Badge variant="outline">{st?.count ?? 0} currencies</Badge>
        {st?.fetchedAt && <Badge variant="outline">Checked {new Date(st.fetchedAt).toLocaleString()}</Badge>}
        {st?.error && <Badge variant="destructive">{st.error}</Badge>}
      </div>
      <div className="space-y-1.5">
        <Label>API key {st?.hasKey && <span className="text-muted-foreground">(leave blank to keep the saved one)</span>}</Label>
        <Input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Paste a new ExchangeRate-API key" />
      </div>
      <div className="space-y-1.5">
        <Label>Update rates every (hours)</Label>
        <Input type="number" min={1} max={168} value={cfg.refreshHours} onChange={(e) => setCfg({ ...cfg, refreshHours: Math.max(1, Math.min(168, Number(e.target.value) || 6)) })} />
        <p className="text-xs text-muted-foreground">Default 6 hours. The free plan updates once a day.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy} onClick={onSave} className="gradient-primary text-primary-foreground">Save settings</Button>
        <Button disabled={busy} variant="outline" onClick={onTest}>{key ? "Test this key" : "Test & refresh now"}</Button>
      </div>
    </Card>
  );
}
