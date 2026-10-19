import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type ClaimFund = {
  balance: number;
  profit: number;
  deposit: number;
  withdrawal: number;
  bonus: number;
};
export type ClaimFundEntry = ClaimFund & { email: string; claimed: boolean; createdAt: string };

type Ctx = { supabase: any; userId: string };

async function assertAdmin(context: Ctx) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Admins only");
}

async function readAll(admin: any): Promise<Record<string, ClaimFundEntry>> {
  const { data } = await admin.from("site_settings").select("value").eq("key", "claim_funds").maybeSingle();
  return (data?.value ?? {}) as Record<string, ClaimFundEntry>;
}

async function writeAll(admin: any, map: Record<string, ClaimFundEntry>) {
  const { error } = await admin
    .from("site_settings")
    .upsert({ key: "claim_funds", value: map, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw new Error(error.message);
}

const fundSchema = z.object({
  email: z.string().email(),
  balance: z.number().min(0).max(1e12),
  profit: z.number().min(0).max(1e12),
  deposit: z.number().min(0).max(1e12),
  withdrawal: z.number().min(0).max(1e12),
  bonus: z.number().min(0).max(1e12),
});

/** Admin: list all claim-fund setups. */
export const getClaimFunds = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as Ctx);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const map = await readAll(supabaseAdmin);
    return Object.values(map).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  });

/** Admin: create or replace a claim fund for an email. */
export const setClaimFund = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: ClaimFund & { email: string }) => fundSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as Ctx);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const map = await readAll(supabaseAdmin);
    const key = data.email.trim().toLowerCase();
    map[key] = {
      email: key,
      balance: data.balance,
      profit: data.profit,
      deposit: data.deposit,
      withdrawal: data.withdrawal,
      bonus: data.bonus,
      claimed: map[key]?.claimed ?? false,
      createdAt: map[key]?.createdAt ?? new Date().toISOString(),
    };
    await writeAll(supabaseAdmin, map);
    return { ok: true };
  });

/** Admin: delete a claim fund. */
export const deleteClaimFund = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { email: string }) => z.object({ email: z.string().email() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as Ctx);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const map = await readAll(supabaseAdmin);
    delete map[data.email.trim().toLowerCase()];
    await writeAll(supabaseAdmin, map);
    return { ok: true };
  });

/** Signed-in user: claim the fund set up for their email (once). Returns null when nothing to claim. */
export const claimMyFund = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("email")
      .eq("id", (context as Ctx).userId)
      .maybeSingle();
    const email = profile?.email?.trim().toLowerCase();
    if (!email) return null;
    const map = await readAll(supabaseAdmin);
    const entry = map[email];
    if (!entry || entry.claimed) return null;
    map[email] = { ...entry, claimed: true };
    await writeAll(supabaseAdmin, map);
    return { balance: entry.balance, profit: entry.profit, deposit: entry.deposit, withdrawal: entry.withdrawal, bonus: entry.bonus } as ClaimFund;
  });
