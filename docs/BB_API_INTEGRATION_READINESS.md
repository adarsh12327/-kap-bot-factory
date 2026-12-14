# Bots.Business integration status

The previous REST API proposal is superseded by the native BB installation flow in [BB_NATIVE_INSTALL_FLOW.md](BB_NATIVE_INSTALL_FLOW.md).

## Native methods verified from official Bots.Business documentation

- `BBAdmin.installBot(options)` is available to ordinary bot owners for cloning/installing an accessible source bot, subject to access and anti-abuse checks. Its documented options include `bot_id`, `email`, `token`, `bot_properties`, `as_protected`, and `run_now`.
- `Bot.importGit({ branch, success })` imports a configured Git repository branch and calls a named success command.
- Git import replaces all commands and installed libraries in the destination bot. It must only run in a new customer clone.
- BBAdmin installation does not return an installed bot object synchronously. The Maker must not claim LIVE from the call itself.

Official references:
- https://help.bots.business/bjs-reference/bb-admin
- https://help.bots.business/bjs-reference/bot
- https://help.bots.business/integrations/git
- https://help.bots.business/integrations/repository-format

## Current implementation

- Main Maker: Bots.Business commands and existing BB properties/database.
- Customer install: native `BBAdmin.installBot()`.
- Customer template: GitHub branch `customer-referral-template`.
- Customer template import: native `Bot.importGit({ branch: "customer-referral-template", success: "/template_import_done" })`.
- Main Maker GitHub auto-import workflow remains configured for `commands/**`.
- Customer branch has a separate syntax-check workflow.
- No Vercel, Railway, Redis, or external database is part of the agreed architecture.
- The raw BotFather token is not stored in Maker User Properties or Bot Properties; it is passed directly to BBAdmin from the current private-chat command execution after the incoming message is deleted.
- The Maker records only an installation request, not a verified LIVE status.

## One-time setup

Set Main Maker Bot Property `kap_bb_owner_email` to the email of the Bots.Business account that owns the Main Maker and should host customer bots. Do not store an account password or API key.

The source Main Maker bot must be accessible to that account and must not be protected. The native installer can reject inaccessible/protected source bots or requests that fail BB anti-abuse checks.

## Test gate

Use a disposable BotFather token first. Verify:
1. BBAdmin accepts the installation request.
2. A customer bot appears in the expected BB account.
3. The cloned bot starts and imports the explicit customer branch.
4. The imported customer bot has the expected owner, username, theme and plan properties.
5. Force Join, referral rewards, daily bonus, UPI save, withdrawal reserve, approval and rejection behave correctly.
6. Main Maker never displays LIVE until the customer template import has been independently confirmed.

The BJS HTTP transport certificate limitation is not relevant to this native BB-only flow because the Maker does not send credentials through BJS HTTP.
