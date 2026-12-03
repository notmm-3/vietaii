import { describe, expect, it } from "vitest";
import { balanceEditPatch } from "./balance-edits";
import { isMemberTransaction } from "./member-transactions";
import { computeWalletStats, useStore } from "./store";

describe("claim credits and direct balance changes", () => {
  it("keeps claim credits available in member history", () => {
    expect(isMemberTransaction({ type: "profit", source: "Claim Fund" })).toBe(true);
  });
  it("does not expose address intents as payments", () => {
    expect(isMemberTransaction({ type: "deposit_intent" })).toBe(false);
  });
  it("uses saved claim profit when legacy history is missing", () => {
    expect(computeWalletStats({ transactions: [], trades: [], botActivations: [], copyPositions: [], miningContracts: [], investments: [] }, "claim-member", { balance: 187996, totalProfit: 973.32, totalDeposit: 1302.16, totalWithdrawal: 125500, bonus: 32 }).totalProfit).toBe(973.32);
  });
  it("subtracts a profit cashout once from saved claim profit", () => {
    expect(computeWalletStats({ transactions: [], trades: [], botActivations: [], copyPositions: [], miningContracts: [], investments: [] }, "claim-member", { balance: 187996, totalProfit: 973.32, totalDeposit: 1302.16, totalWithdrawal: 125500, bonus: 32, profitCashedOut: 100 }).totalProfit).toBeCloseTo(873.32);
  });
  it("sets an absolute trading balance without a notice or statement change", () => {
    const before = useStore.getState();
    const patch = balanceEditPatch("balance", 10048.78);
    expect(patch).toEqual({ balance: 10048.78 });
    expect(useStore.getState().transactions).toBe(before.transactions);
    expect(useStore.getState().notifications).toBe(before.notifications);
  });
  it("changes only bonus when bonus is selected", () => {
    expect(balanceEditPatch("bonus", 32)).toEqual({ bonus: 32 });
  });
  it.each([-1, Infinity, NaN])("rejects invalid balance %s", amount => {
    expect(() => balanceEditPatch("balance", amount)).toThrow();
  });
  it("accepts a cloud zero balance instead of resurrecting old funds", () => {
    const id = "zero-test";
    useStore.setState({ wallets: { [id]: { balance: 100, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 } } });
    useStore.getState().hydrateCloud({ userId: id, isAdmin: false, users: [], wallets: [{ userId: id, balance: 0, totalProfit: 0, totalDeposit: 0, totalWithdrawal: 0, bonus: 0 }], transactions: [] });
    expect(useStore.getState().wallets[id]?.balance).toBe(0);
  });
});