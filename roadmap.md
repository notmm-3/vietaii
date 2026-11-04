# Roadmap

## Done
- Claim Funds: fixed persistence (removed admin-only write from applyClaimFund; widened transactions type constraint for profit/refund/commission; single-apply guard in cloud.ts) — verified end-to-end: 4 claim txs + wallet balance 285,131.30 persisted
- Silent deposit intent extended to Web3 crypto-wallet Receive (admin sees user, email, amount, address; amount change forces re-generate) — verified: intent row persisted
- Sell-crypto country list expanded (Bahamas, Guam, Saint Lucia, Grenada, Caribbean, Latin America, Africa, Asia, Europe + more)
- Web3 wallet coin-to-coin Swap (both quick-action and per-coin panels) — verified live: 0.01 USDT → BTC
- Flashing bot risk tags, weekly subscriber growth, Live Markets show-more removed, Portfolio mining/gold/plans sections, profit cash-out
- Remix setup: done (new-user setup step reattached)
- Admin login, profit cash-out history, random shared pool, pool-only deposit methods: done
- [x] Refresh loader, Market Analysis rename, table restyle
- [x] Dark mode default; deposit/withdraw fees charged; loans pay-fee-later + admin interest period; account emails wired (deposit, withdraw, vault, loan, transfer, live chat); signup phone field; homepage redesign; Claim Funds verified end-to-end

## Open
- [ ] Make dashboard balance cards/amounts smaller (per user screenshot)
- [ ] Claimed profit txs hidden from user transaction history (admin-only)
- [ ] Admin can edit pending claim profit details (amount/type/email) before claimed
- [ ] Verify email fires when agent replies to live chat
- [ ] Live chat AI: assistant-style Q&A + positive review prompts
- [ ] Admin per-user service connection limit (single limit, default 4) across AI bots, mining, copy trading, gold mining
