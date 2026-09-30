import { supabase } from "@/integrations/supabase/client";

const FLAG = "vietai-session-alive";
const CHANNEL = "vietai-session";

/** Marks this browser tab as having an active sign-in (call after successful sign-in). */
export function markSessionAlive() {
  try { sessionStorage.setItem(FLAG, "1"); } catch { /* ignore */ }
}

/**
 * When the browser was closed, sessionStorage is wiped. If a saved sign-in exists but no
 * open tab vouches for it, sign the user out so they must enter email + password again.
 */
export async function enforceBrowserSession(): Promise<void> {
  if (typeof window === "undefined") return;
  let bc: BroadcastChannel | null = null;
  try { bc = new BroadcastChannel(CHANNEL); } catch { /* unsupported */ }
  if (bc) {
    bc.onmessage = (e) => {
      if (e.data === "ping" && sessionStorage.getItem(FLAG)) bc!.postMessage("pong");
    };
  }
  if (sessionStorage.getItem(FLAG)) return;

  const { data } = await supabase.auth.getSession();
  if (!data.session) return;

  const alive = await new Promise<boolean>((resolve) => {
    if (!bc) return resolve(false);
    const t = setTimeout(() => resolve(false), 400);
    const onMsg = (e: MessageEvent) => {
      if (e.data === "pong") { clearTimeout(t); bc!.removeEventListener("message", onMsg); resolve(true); }
    };
    bc.addEventListener("message", onMsg);
    bc.postMessage("ping");
  });

  if (alive) markSessionAlive();
  else await supabase.auth.signOut();
}
