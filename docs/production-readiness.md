# Production readiness

**The application is not accepting new customers, deposits, or bot purchases.**
The frontend launch gate is intentionally closed, and
`20261224070000_pause_public_launch.sql` adds matching database-side guards.
Apply that migration to the production Supabase project before relying on the
frontend gate. The database guard pauses new account creation, deposit and bot
purchase transactions, commissions, check-in rewards, and signup bonuses.
Withdrawal requests and existing bot-income claims are not disabled.

Do not open registration or accept money until all of the following are
verified by the business and qualified professionals:

- Confirm the operating entity, jurisdictions served, and required financial,
  consumer-protection, privacy, and AML/KYC approvals.
- Have the product's advertised returns, referral compensation, customer
  terms, and risk disclosures reviewed. Do not promise or imply guaranteed
  returns.
- Replace manual payment instructions with an approved payment provider and
  reconcile deposits, withdrawals, refunds, and disputes end to end.
- Review every Supabase table, RPC, trigger, and policy using production-like
  accounts; confirm customers cannot change balances, roles, or another
  customer's data.
- Verify backup and recovery, monitoring, incident response, support ownership,
  and a tested process for honoring withdrawals and outstanding customer
  balances.
- Run end-to-end tests for registration, authentication, payment settlement,
  withdrawal, admin review, and account deletion before enabling the launch.

The launch gate in `src/lib/launch-status.ts` must only be changed after this
review and after the database and payment controls have been independently
verified. Removing the database migration's guards also requires an explicit,
reviewed database change.
