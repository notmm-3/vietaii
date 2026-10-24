import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type FxConfig = { enabled: boolean; refreshHours: number };
export const DEFAULT_FX: FxConfig = { enabled: true, refreshHours: 6 };
type FxCache = { fetchedAt: string | null; providerUpdated: string | null; error: string | null; rates: Record<string, number> };
const EMPTY: FxCache = { fetchedAt: null, providerUpdated: null, error: null, rates: {} };

async function adminClient() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin as any;
}
async function readSite(admin: any): Promise<FxConfig> {
  const { data } = await admin.from("site_settings").select("value").eq("key", "fx_rates").maybeSingle();
  return { ...DEFAULT_FX, ...(data?.value ?? {}) };
}
async function readPriv<T>(admin: any, key: string, fb: T): Promise<T> {
  const { data } = await admin.from("private_settings").select("value").eq("key", key).maybeSingle();
  return (data?.value ?? fb) as T;
}
async function writePriv(admin: any, key: string, value: unknown) {
  await admin.from("private_settings").upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
}
async function apiKey(admin: any) {
  const v = await readPriv<{ key?: string }>(admin, "exchangerate_api_key", {});
  return v.key || process.env["EXCHANGE_RATE_API_KEY"] || null;
}

async function fetchRates(key: string): Promise<FxCache> {
  const now = new Date().toISOString();
  try {
    const res = await fetch(`https://v6.exchangerate-api.com/v6/${encodeURIComponent(key)}/latest/USD`);
    const j: any = await res.json().catch(() => ({}));
    if (j.result !== "success" || !j.conversion_rates) {
      return { ...EMPTY, fetchedAt: null, error: `Provider error: ${j["error-type"] ?? res.status}` };
    }
    return { fetchedAt: now, providerUpdated: j.time_last_update_utc ?? null, error: null, rates: j.conversion_rates };
  } catch {
    return { ...EMPTY, error: "Could not reach ExchangeRate-API" };
  }
}

async function refresh(admin: any, prev: FxCache): Promise<FxCache> {
  const key = await apiKey(admin);
  if (!key) { const n = { ...prev, error: "No API key saved" }; await writePriv(admin, "fx_cache", n); return n; }
  const r = await fetchRates(key);
  // Keep last good rates when a refresh fails.
  const next = r.error ? { ...prev, error: r.error } : r;
  await writePriv(admin, "fx_cache", next);
  return next;
}

/** Public: latest USD-based rates (cached server-side; never exposes the key). */
export const getFxRates = createServerFn({ method: "GET" }).handler(async () => {
  const admin = await adminClient();
  const cfg = await readSite(admin);
  if (!cfg.enabled) return { enabled: false, rates: {} as Record<string, number>, updated: null as string | null };
  let cache = await readPriv<FxCache>(admin, "fx_cache", EMPTY);
  const age = cache.fetchedAt ? Date.now() - new Date(cache.fetchedAt).getTime() : Infinity;
  if (age > cfg.refreshHours * 3_600_000) cache = await refresh(admin, cache);
  return { enabled: true, rates: cache.rates ?? {}, updated: cache.providerUpdated };
});

async function assertAdmin(context: any) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Admins only");
}

export const getFxAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const admin = await adminClient();
    const c = await readPriv<FxCache>(admin, "fx_cache", EMPTY);
    return { config: await readSite(admin), hasKey: !!(await apiKey(admin)), fetchedAt: c.fetchedAt, providerUpdated: c.providerUpdated, error: c.error, count: Object.keys(c.rates ?? {}).length };
  });

export const saveFxAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    config: z.object({ enabled: z.boolean(), refreshHours: z.number().min(1).max(168) }),
    apiKey: z.string().trim().max(100).regex(/^[A-Za-z0-9]*$/, "Invalid key").optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const admin = await adminClient();
    const { error } = await admin.from("site_settings").upsert({ key: "fx_rates", value: data.config, updated_at: new Date().toISOString() }, { onConflict: "key" });
    if (error) throw new Error(error.message);
    if (data.apiKey) await writePriv(admin, "exchangerate_api_key", { key: data.apiKey });
    return { ok: true };
  });

/** Admin: test the saved key (or a new one before saving) and refresh rates. */
export const testFxAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ apiKey: z.string().trim().max(100).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const admin = await adminClient();
    if (data.apiKey) {
      const r = await fetchRates(data.apiKey);
      return { ok: !r.error, error: r.error, count: Object.keys(r.rates).length, sample: { EUR: r.rates.EUR, GBP: r.rates.GBP, NGN: r.rates.NGN } };
    }
    const r = await refresh(admin, await readPriv<FxCache>(admin, "fx_cache", EMPTY));
    return { ok: !r.error, error: r.error, count: Object.keys(r.rates ?? {}).length, sample: { EUR: r.rates?.EUR, GBP: r.rates?.GBP, NGN: r.rates?.NGN } };
  });
