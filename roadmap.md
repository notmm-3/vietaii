# Roadmap

## Done
- Claim Funds: fixed persistence, verified end-to-end; claimed-profit transactions hidden from member wallet/performance/earnings (admin still sees all); admin can edit unclaimed claim entries — verified in preview
- Service connection limit (default 4, 0 = unlimited): admin Settings card saves to backend (`service_limit` setting), members load it on sign-in, one shared count across AI bots + mining + gold mining + copy trading; verified live: second activation blocked with the limit message; unit tests in `src/lib/service-limit.test.ts`
- Service activations now persist across devices (new `service_connections` backend table; activate/deactivate synced; fresh-device hydration verified)
- Live chat assistant: question-driven answers, false marketing claims removed, verified
- Dashboard balance cards compacted per reference screenshot
- Homepage redesign renders (verified)
- Silent deposit intent logging, Web3 receive logging, swaps, country list, flashing tags, Market Analysis rename, refresh loader, dark-mode default, fees, loans, emails wired, signup phone, remix setup
- Test cleanup: $100 test activation refunded to member wallet; service limit restored to 4

## Open
- [ ] Live-chat agent-reply email: send path is wired (reply → email to the chatter's address) but delivery could not be observed end-to-end; guest support chats are still stored per-browser, so an agent only sees chats from the same browser
