export type BalanceTarget = "balance" | "bonus";

export const ACCOUNT_BALANCE_TARGETS = ["balance", "profit", "withdrawal", "bonus", "referral", "crypto"] as const;
export type AccountBalanceTarget = (typeof ACCOUNT_BALANCE_TARGETS)[number];

/** Only the selected balance changes; no statement or notice payload is created. */
export function balanceEditPatch(target: BalanceTarget, amount: number) {
  if (!Number.isFinite(amount) || amount < 0 || amount > 1e12) throw new Error("Enter a valid balance");
  return target === "balance" ? { balance: amount } : { bonus: amount };
}