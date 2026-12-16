# KAP Bot Factory — Rewrite Architecture

## Release policy
- This branch is the rewrite workspace. Production `main` is not changed by this document.
- The existing source is preserved in `backup/pre-redesign-2026-12-16`.
- Customer token intake and cloning stay disabled until the installer passes the acceptance tests below.
- No Redis, Cloudflare D1, or new paid infrastructure is part of this design.

## Architecture decision
The Main Maker will use one authoritative execution path: the Bots.Business native Main Maker. A Telegram update must not be handled by both the Vercel webhook and the BB wildcard installer. The Vercel webhook implementation that currently contains Redis calls is legacy and is not an installation authority.

The BB Main Maker owns:
1. Customer setup wizard state.
2. Template/theme/plan selection.
3. Token intake only after the installer is proven safe.
4. A single installation coordinator.
5. Launch verification and customer-facing status.

The customer template owns its own customer-facing commands and settings. It must never be imported into the Main Maker.

## Installation invariants
1. Only one command/module is allowed to call `BBAdmin.installBot()`.
2. No retry path may call `BBAdmin.installBot()` after an uncertain outcome.
3. A duplicate update must be rejected before it can reach the installer.
4. The token itself must never be written to Bot/User properties, logs, GitHub, or Vercel logs.
5. A token's Telegram bot ID is the identity key; username is not a safe identity key because usernames can change.
6. A request is not marked LIVE until the created BB bot is found and its launch status is verified.
7. If the platform cannot provide a documented atomic claim primitive, ambiguous/concurrent requests fail closed for manual review. Do not claim exactly-once guarantees based on a normal read-then-write property check.

## Critical platform constraint
Bots.Business properties expose get/set operations, but the current project has not established a documented compare-and-set, transaction, or atomic lock primitive. A pair of `getProperty()` then `setProperty()` calls is not a concurrency-safe lock. Therefore, a no-database design can guarantee a single installer call only if the BB platform serializes command execution for the relevant bot/user or provides a documented atomic primitive. This must be verified before token intake is enabled.

## Phases
### Phase 1 — isolate legacy paths
- Keep production unchanged.
- Remove the Vercel Redis webhook from the active architecture; it must not process Main Maker updates.
- Audit all BB command files and ensure there is exactly one textual reference to `BBAdmin.installBot(`.
- Ensure only one wildcard command is imported into Main Maker.
- Keep token prompt and token handler paused.

### Phase 2 — rebuild Main Maker
- Common validation helpers.
- Single state machine: idle → choosing_template → choosing_theme → choosing_plan → username_pending → token_pending → install_requested → verifying → live / needs_manual_review.
- All callbacks and plain text routed through one dispatcher.
- Every command has explicit private-chat and owner/admin authorization checks.
- No secrets in user-visible messages or logs.

### Phase 3 — rebuild customer template
- Referral Earning + Force Join only.
- Green Premium, Blue Modern, Purple Royal themes.
- Menu: Balance, Refer & Earn, Bonus, Withdraw, Add UPI.
- Admin controls for force-join channels, reward values, withdrawals, and user moderation.
- All wallet mutations validate inputs and prevent self-referrals/repeated claims.

### Phase 4 — acceptance tests
- Static scan: exactly one `BBAdmin.installBot(` call site.
- Static scan: no Redis references or environment dependency.
- Static scan: no token logging/storage.
- BB import verification: every expected command exists exactly once; exactly one wildcard handler.
- Duplicate update test: same message/update replayed several times; only one request enters the install coordinator.
- Concurrent update test: two deliveries for the same token at once; either one install call or both safely rejected pending manual review. Never multiple clones.
- Launch test: a single customer bot is found and confirmed working before status becomes LIVE.

## Do not do
- Do not delete existing customer bots or source bots.
- Do not revoke/regenerate tokens automatically.
- Do not add Redis, D1, another database, or paid service without explicit approval.
- Do not re-enable token intake just because syntax checks pass.
