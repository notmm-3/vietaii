# Roadmap

## Done
- Claim Funds: fixed persistence (removed admin-only write from applyClaimFund; widened transactions type constraint for profit/refund/commission; single-apply guard in cloud.ts) — verified end-to-end: 4 claim txs + wallet balance 285,131.30 persisted
- Silent deposit intent extended to Web3 crypto-wallet Receive (admin sees user, email, amount, address; amount change forces re-generate) — verified: intent row persisted
- Sell-crypto country list expanded (Bahamas, Guam, Saint Lucia, Grenada, Caribbean, Latin America, Africa, Asia, Europe + more)
- Web3 wallet coin-to-coin Swap (both quick-action and per-coin panels) — verified live: 0.01 USDT → BTC
- Flashing bot risk tags, weekly subscriber growth, Live Markets show-more removed, Portfolio mining/gold/plans sections, profit cash-out
- Remix setup: done (new-user setup step reattached)
- Admin login, profit cash-out history, random shared pool, pool-only deposit methods: done

## Open
- Dark mode default; deposit/withdraw fees charged; loans pay-fee-later + admin interest period + summary; account emails (deposit, withdraw, vault, loan, transfer, live chat)
- Phone number at sign-up (verify saved); fix Claim Funds for admin setup + user claim on signup/sign-in
- [x] Refresh loader, Market Analysis rename, table restyle
- [ ] Make dashboard balance cards/amounts smaller (per user screenshot)
