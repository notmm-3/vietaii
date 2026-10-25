/** Fire-and-forget account emails. Never blocks or breaks the UI flow. */
export type NotifyRow = { label: string; value: string };
export type NotifyOpts = {
  kind: string; title: string; message?: string; rows?: NotifyRow[]; path?: string;
  toEmail?: string; toName?: string; idKey?: string;
};

export function notifyEmail(opts: NotifyOpts) {
  if (typeof window === "undefined") return;
  import("./notify.functions")
    .then(({ sendAccountEmail }) => sendAccountEmail({ data: { message: "", rows: [], ...opts } }))
    .catch(() => { /* email is best-effort */ });
}

export function supportReceipt(email: string, name: string, subject: string, chatId?: string) {
  if (typeof window === "undefined" || !email) return;
  import("./notify.functions")
    .then(({ sendSupportReceipt }) => sendSupportReceipt({ data: { email, name, subject, chatId } }))
    .catch(() => {});
}

export const usd = (n: number) => `$${(Number.isFinite(n) ? n : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
