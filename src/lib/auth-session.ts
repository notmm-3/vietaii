import { supabase } from "@/integrations/supabase/client";
import { enforceBrowserSession } from "./session-guard";

let browserSession: Promise<void> | undefined;
/** Share browser-close enforcement between startup and the protected route gate. */
export function initializeBrowserSession() {
  browserSession ??= enforceBrowserSession();
  return browserSession;
}

export function matchesSession(accountId: string | null, sessionId: string | undefined, impersonatorId?: string | null) {
  if (!sessionId) return false;
  return accountId === sessionId || (!!impersonatorId && impersonatorId === sessionId);
}

export async function authenticatedIdentity() {
  await initializeBrowserSession();
  const { data, error } = await supabase.auth.getUser();
  return error ? null : data.user;
}