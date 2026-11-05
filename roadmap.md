# Roadmap

## Live chat + admin messaging (current)
- [ ] DB: `support_messages` + `sent_emails` tables with RLS/grants
- [ ] `src/lib/chat.functions.ts`: guest/member send, member/guest fetch, admin list/reply/close, email-log list
- [ ] Log every website email to `sent_emails` (notify.functions deliver + support receipt)
- [ ] LiveChat: self-help option chips, standalone final "received" message ending conversation, minimize + close, cloud sync across devices, emails only on agent reply
- [ ] Admin SupportTab: cloud-backed, shows closed chats, reply emails user
- [ ] Admin SendEmailTab: real sending via account email + cloud email log + per-user selection
- [ ] Verify: typecheck/build, member+guest chat round-trip, admin reply email hook
