export const ACCOUNT_NOTICES = [
  ["deposit_outcome", "Deposit result", "Your deposit status has been updated. Review the transaction details in your account."],
  ["withdraw_outcome", "Withdrawal result", "Your withdrawal status has been updated. Review the transaction details in your account."],
  ["withdraw_request", "Withdrawal request received", "Your withdrawal request has been received. You can follow its status in your account."],
  ["claim_fund", "Funds added to your account", "The funds configured for your account have been added. Review the recorded amounts in your account."],
  ["claim_diversification", "Diversification information for your VietAi account", "Review how your funds are allocated before withdrawing or reinvesting. Diversification can help manage concentration risk, but it does not guarantee returns or prevent losses."],
  ["loan_request", "Loan application received", "Your application has been received. Review the fees, repayment terms and status in your account."],
  ["loan_approved", "Loan application approved", "Your loan status has been updated. Review the credited amount and repayment terms in your account."],
  ["loan_declined", "Loan application declined", "Your loan application was declined. Contact support if you need more information."],
  ["loan_fee", "Loan fee payment received", "Your payment reference has been received and is awaiting confirmation."],
  ["loan_repaid", "Loan repayment updated", "Your repayment status has been updated. Review the details in your account."],
  ["crypto_deposit", "Crypto Vault deposit received", "Your Crypto Vault deposit status has been updated."],
  ["crypto_withdraw", "Crypto Vault withdrawal updated", "Your Crypto Vault withdrawal status has been updated."],
  ["transfer_sent", "Transfer recorded", "Your account transfer has been recorded. Review its details in your transaction history."],
  ["transfer_received", "Transfer received", "You received a transfer. Review the sender and amount in your transaction history."],
  ["support_receipt", "We received your message", "Your message is in the support queue. An assigned agent will respond when available."],
] as const;
export type NoticeOverride = { kind: string; title: string; message: string; enabled: boolean };