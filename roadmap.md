# Roadmap

## Live chat + admin messaging (current)
- [ ] Latest: real single-recipient account email sending, reuse sent email in editor and collapse its details
- [ ] Latest: replace selected homepage confirmation/reviewed-withdrawal wording without weakening email confirmation
- [ ] DB: `support_messages` + `sent_emails` tables with RLS/grants
- [ ] `src/lib/chat.functions.ts`: guest/member send, member/guest fetch, admin list/reply/close, email-log list
- [ ] Log every website email to `sent_emails` (notify.functions deliver + support receipt)
- [ ] LiveChat: self-help option chips, standalone final "received" message ending conversation, minimize + close, cloud sync across devices, emails only on agent reply
- [ ] Admin SupportTab: cloud-backed, shows closed chats, reply emails user
- [ ] Admin SendEmailTab: real sending via account email + cloud email log + per-user selection
- [ ] Activity across devices for admin/users
- [ ] Vault deposits labelled "Vault deposit" in admin, credit vault balance; vault history shows Receive/Sent
- [ ] Vault USD value follows live coin price (no drifting)
- [ ] Vault deposits excluded from Total Deposit
- [ ] Smaller dashboard stat amounts
- [ ] Verify: typecheck/build, member+guest chat round-trip, admin reply email hook
- [ ] Remove homepage KYC card; reviews as sliding carousel with info below
- [ ] Bulk email: not allowed via app emails (marketing) — individual only
