import { markAccountReady } from "./boot-state";
import { supabase } from "@/integrations/supabase/client";
import {
  cloudAdminWrite,
  adminSetBalance,
  cloudDeleteUser, adminSoftDeleteUser,
  cloudAdjustBalance,
  cloudBootstrap,
  cloudSaveCryptoWallet,
  cloudSaveWalletConnection,
  cloudSaveProfile,
  cloudSaveTransactions,
  cloudSaveServiceConnection,
  cloudSaveWallet,
  cloudSetUserFlags,
  cloudSetUserFeature,
  cloudSettleTransaction,
} from "./cloud.functions";
import { markSessionAlive } from "./session-guard";
import { initializeBrowserSession } from "./auth-session";
import { cloudMirror, isCloudId } from "./cloud-bridge";
import { useStore, type Transaction, type Wallet } from "./store";
import { getServiceLimit } from "./admin-control.functions";
import { claimWelcomeBonus } from "./admin-control.functions";
import { AccountWriteQueue } from "./account-write-queue";
import type { AccountBalanceTarget } from "./balance-edits";
import { syncErrorKind } from "./sync-errors";

const accountWrites = new AccountWriteQueue();
let readRevision = 0;
let accountReadAt = 0;
export const lastAccountReadAt = () => accountReadAt;
export async function refreshAccountLive() {
  if (timer) { clearTimeout(timer); timer = undefined; }
  while (accountWrites.pending || flushing) await new Promise(resolve => setTimeout(resolve, 100));
  await flush();
  return refreshCloud();
}

export async function setAccountBalance(userId: string, target: AccountBalanceTarget, amount: number, coin?: string) {
  await accountWrites.enqueue(async () => {
    while (flushing) await new Promise(resolve => setTimeout(resolve, 20));
    await adminSetBalance({ data: { userId, target, amount, ...(coin ? { coin } : {}) } });
  });
  const result = await refreshCloud();
  if (!result.ok) throw new Error(result.error ?? "Could not refresh balance");
}

const isBrowser = typeof window !== "undefined";

/* ---------------------------------- auth ---------------------------------- */

export async function cloudSignIn(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return { ok: false, error: /banned/i.test(error.message) ? "Account not found" : error.message };
  markSessionAlive();
  const res = await refreshCloud();
  if (!res.ok) return res;
  const user = useStore.getState().currentUser();
  if (user?.suspended) {
    await cloudSignOut();
    return { ok: false, error: "Account suspended. Contact support." };
  }
  return { ok: true };
}

export async function cloudSignUp(data: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  referral?: string;
  signupToken?: string;
}): Promise<{ ok: boolean; error?: string; needsEmailConfirm?: boolean }> {
  const { data: res, error } = await supabase.auth.signUp({
    email: data.email.trim(),
    password: data.password,
    options: {
      emailRedirectTo: `${window.location.origin}/auth`,
      data: { full_name: data.fullName, phone: data.phone ?? null, referred_by: data.referral ?? null, ...(data.signupToken ? { signup_token: data.signupToken } : {}) },
    },
  });
  if (error) return { ok: false, error: error.message };
  if (res.user && Array.isArray(res.user.identities) && res.user.identities.length === 0) return { ok: false, error: "An account may already exist with this email. Please sign in or reset your password." };
  if (!res.session) return { ok: true, needsEmailConfirm: true };
  markSessionAlive();
  await refreshCloud();
  return { ok: true };
}

export async function cloudSignOut() {
  await supabase.auth.signOut();
  useStore.setState({ currentUserId: null });
}

export async function cloudRequestPasswordReset(email: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/auth`,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

/* --------------------------------- loading -------------------------------- */

// Guard against concurrent refreshCloud calls both claiming the same fund.
let claimInFlight: Promise<unknown> | null = null;
function claimFundOnce(): Promise<unknown> {
  if (!claimInFlight) {
    claimInFlight = claimWelcomeBonus({})
      .then((bonus) => {
        const uid2 = useStore.getState().currentUserId;
        if (bonus && uid2) useStore.getState().applyWelcomeBonus(uid2, bonus.coin, bonus.usd);
      })
      .catch(() => { /* no claim fund — ignore */ })
      .finally(() => { claimInFlight = null; });
  }
  return claimInFlight;
}

export async function refreshCloud(): Promise<{ ok: boolean; error?: string }> {
  if (accountWrites.pending) return { ok: true };
  const revision = accountWrites.revision;
  const read = ++readRevision;
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) { useStore.setState({ currentUserId: null }); markAccountReady(); return { ok: false, error: "Please sign in again to access your account." }; }
    const payload = await cloudBootstrap();
    if (!accountWrites.acceptsRead(revision) || read !== readRevision) return { ok: true };
    useStore.getState().hydrateCloud(payload);
    lastWalletVersion = payload.walletVersion;
    lastWallet = JSON.stringify(useStore.getState().wallets[payload.userId] ?? {});
    accountReadAt = Date.now();
    // Admin-configured service limit applies on every device.
    getServiceLimit({})
      .then((limit) => {
        const s = useStore.getState();
        useStore.setState({ settings: { ...s.settings, serviceLimit: limit } });
      })
      .catch(() => { /* keep default */ });
    markAccountReady();
    // Apply any admin-set claim fund waiting for this email (server marks it claimed, so this runs once).
    await claimFundOnce();
    return { ok: true };
  } catch (e) {
    markAccountReady();
    return { ok: false, error: e instanceof Error ? e.message : "Could not load your account" };
  }
}

/* --------------------------------- syncing -------------------------------- */

let lastWallet = "";
let lastWalletVersion: string | null = null;
let flushing = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let retryAfter = 0;
let lastSyncError: Error | undefined;
const reportedRejections = new Set<string>();

/** Resolve only once the member's queued statements are saved online. */
export async function persistAccountChanges() {
  if (timer) { clearTimeout(timer); timer = undefined; }
  while (flushing || accountWrites.pending) await new Promise(resolve => setTimeout(resolve, 50));
  await flush(true);
  if (lastSyncError) throw lastSyncError;
  const state = useStore.getState();
  if (state.transactions.some(t => t.userId === state.currentUserId && !isCloudId(t.id))) {
    throw new Error("Your request has not been saved yet. Check your connection and try again.");
  }
}

async function flush(force = false) {
  if (flushing || accountWrites.pending || (!force && Date.now() < retryAfter)) return;
  const state = useStore.getState();
  const userId = state.currentUserId;
  if (!userId) return;
  flushing = true;
  try {
    lastSyncError = undefined;
    const { data } = await supabase.auth.getSession();
    if (!data.session || data.session.user.id !== userId) throw new Error("Please sign in again to save your request.");
    const pending: Transaction[] = state.transactions.filter((t) => t.userId === userId && !isCloudId(t.id));
    const funding = pending.some(t => (t.type === "deposit" || t.type === "withdrawal") && t.status === "pending");
    let inserted = false;
    if (pending.length > 0) {
      const save = (items: Transaction[]) => cloudSaveTransactions({
        data: {
          items: items.map((t) => ({
            clientKey: t.clientKey ?? t.id,
            type: t.type,
            amount: t.amount,
            status: t.status,
            note: t.note,
            createdAt: t.createdAt,
            source: t.source,
            method: t.method,
            details: t.details,
            fee: t.fee,
          })),
        },
      });
      const batch = pending.slice(0, 50);
      const savedIds = new Set<string>();
      try {
        await save(batch);
        batch.forEach(t => savedIds.add(t.id));
      } catch (error) {
        if (syncErrorKind(error) !== "rejected") throw error;
        // Isolate a refused request so it cannot strand other valid submissions.
        for (const item of batch) {
          try { await save([item]); savedIds.add(item.id); }
          catch (failure) {
            if (syncErrorKind(failure) !== "rejected") throw failure;
            savedIds.add(item.id);
            lastSyncError = failure instanceof Error ? failure : new Error(String(failure));
            if (!reportedRejections.has(item.id)) {
              reportedRejections.add(item.id);
              const message = lastSyncError.message;
              void import("sonner").then(({ toast }) => toast.error(message, { id: `rejected-${item.id}` }));
            }
          }
        }
      }
      useStore.setState(st => ({ transactions: st.transactions.filter(t => !savedIds.has(t.id)) }));
      inserted = true;
    }

    const wallet: Wallet | undefined = state.wallets[userId];
    if (wallet && !funding && !lastSyncError) {
      const snapshot = JSON.stringify(wallet);
      if (snapshot !== lastWallet) {
        const result = await cloudSaveWallet({ data: { ...wallet, expectedUpdatedAt: lastWalletVersion } });
        if (result.ok) {
          lastWallet = snapshot;
          lastWalletVersion = result.walletVersion;
        } else {
          await refreshCloud();
        }
      }
    }

    if (inserted) await refreshCloud();
    retryAfter = 0;
    void import("sonner").then(({ toast }) => toast.dismiss("account-sync"));
  } catch (e) {
    console.error("[cloud] sync failed", e);
    lastSyncError = e instanceof Error ? e : new Error("Could not save your request. Please try again.");
    retryAfter = Date.now() + 30000;
    // Background failures retain unsaved requests, without repeatedly interrupting members.
    // Foreground submissions report the exact error through persistAccountChanges.
  } finally {
    flushing = false;
  }
}

function schedule() {
  if (!isBrowser) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = undefined; void flush(); }, 1200);
}

let started = false;

/** Starts session hydration + write-through syncing. Safe to call repeatedly. */
export function startCloudSync() {
  if (!isBrowser || started) return;
  started = true;

  cloudMirror.settleTx = (id, approve) => {
    if (!isCloudId(id)) return;
    void cloudSettleTransaction({ data: { id, approve } }).then(result => {
      if (!result.ok) throw new Error(result.error);
      return refreshCloud();
    }).catch(error => {
      void refreshCloud();
      void import("sonner").then(({ toast }) => toast.error(error instanceof Error ? error.message : "This request could not be processed. Please retry."));
    });
  };
  cloudMirror.adjustBalance = (userId, delta, note) => {
    if (!isCloudId(userId)) return;
    void cloudAdjustBalance({ data: { userId, delta, note } }).then(() => refreshCloud()).catch(console.error);
  };
  cloudMirror.adminWrite = (userId, wallet, txs) => {
    if (!isCloudId(userId)) return;
    const localIds = txs.map((t) => t.id);
    void accountWrites.enqueue(async () => {
      // A background snapshot already saving must finish before this newer edit.
      while (flushing) await new Promise(resolve => setTimeout(resolve, 20));
      return cloudAdminWrite({
      data: {
        userId,
        wallet,
        txs: txs.map((t) => ({
          clientKey: t.id,
          type: t.type,
          amount: t.amount,
          status: t.status as "pending" | "approved" | "rejected",
          note: t.note,
          source: t.source,
          createdAt: t.createdAt,
        })),
      },
      });
    })
      .then(() => {
        // drop the optimistic local rows so the cloud copies don't duplicate
        useStore.setState((st) => ({ transactions: st.transactions.filter((t) => !localIds.includes(t.id)) }));
        return refreshCloud();
      })
      .catch((error: unknown) => {
        console.error("[cloud] admin balance save failed", error);
        void import("sonner").then(({ toast }) => toast.error("Balance could not be saved. Check your connection and try again."));
      });
  };
  cloudMirror.deleteUser = (userId) => {
    if (!isCloudId(userId)) return;
    void adminSoftDeleteUser({ data: { userId } }).catch(console.error);
  };
  cloudMirror.setUserFlags = (userId, flags) => {
    if (!isCloudId(userId)) return;
    void accountWrites.enqueue(() => cloudSetUserFlags({ data: { userId, ...flags } }))
      .then(() => refreshCloud()).catch(error => {
        console.error("[cloud] account status save failed", error);
        void refreshCloud();
        void import("sonner").then(({ toast }) => toast.error("Account status could not be saved. Please retry."));
      });
  };
  cloudMirror.setUserFeature = (userId, feature, enabled) => {
    if (!isCloudId(userId)) return;
    void cloudSetUserFeature({ data: { userId, feature, enabled } }).catch(console.error);
  };
  cloudMirror.saveCryptoWallet = (userId, balances, txs) => {
    if (!isCloudId(userId)) return;
    void accountWrites.enqueue(async () => {
      while (flushing) await new Promise(resolve => setTimeout(resolve, 20));
      const expectedVersion = useStore.getState().wallets[userId]?.cryptoVersion ?? 0;
      const result = await cloudSaveCryptoWallet({ data: { userId, balances, expectedVersion, ...(txs ? { txs } : {}) } });
      if (result.version !== null) useStore.setState(state => {
        const wallet = state.wallets[userId];
        return wallet ? { wallets: { ...state.wallets, [userId]: { ...wallet, cryptoVersion: result.version } } } : {};
      });
    }).then(() => refreshCloud()).catch(error => {
      console.error("[cloud] crypto balance save failed", error);
      void import("sonner").then(({ toast }) => toast.error("Crypto balance could not be saved. Please retry."));
    });
  };
  cloudMirror.saveWalletConnection = (conn) => {
    void cloudSaveWalletConnection({ data: conn }).catch(console.error);
  };
  cloudMirror.saveProfile = (payload) => {
    void cloudSaveProfile({ data: payload }).catch(console.error);
  };
  cloudMirror.saveServiceConnection = (conn) => {
    void cloudSaveServiceConnection({ data: conn }).catch(console.error);
  };

  void initializeBrowserSession().then(() => refreshCloud());

  // Pick up admin decisions (including KYC approval) without requiring the member
  // to sign out or manually refresh. Paused while the tab is hidden.
  const refreshVisibleAccount = () => {
    if (!flushing && !timer && document.visibilityState === "visible" && useStore.getState().currentUserId) void flush().then(() => refreshCloud());
  };
  window.addEventListener("focus", refreshVisibleAccount);
  window.setInterval(refreshVisibleAccount, 15000);

  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") {
      lastWallet = "";
      retryAfter = 0;
      lastSyncError = undefined;
      reportedRejections.clear();
      useStore.setState({ currentUserId: null });
      return;
    }
    // Defer work until the auth client's session lock is released.
    if (event === "SIGNED_IN" || event === "USER_UPDATED") setTimeout(() => { void refreshCloud(); }, 0);
  });

  window.addEventListener("online", refreshVisibleAccount);

  useStore.subscribe(schedule);
}
