# KAP Bot Factory — Native Bots.Business customer installation

## Selected architecture

Customer deployment stays inside Bots.Business. The Main Maker does not call the BB REST API through BJS HTTP and does not use Vercel, Railway, Redis, or an external database.

1. The user selects Referral Earning + Force Join, a theme, and a plan in the Main Maker.
2. The Maker checks the one-time BB account email property `kap_bb_owner_email`.
3. The user enters the customer bot username, then sends its BotFather token in the Maker's private chat.
4. The Maker deletes the incoming token message using Telegram `Api.deleteMessage` and keeps the token only in the current command execution.
5. The Maker calls the documented native `BBAdmin.installBot()` method with its own accessible source bot ID, the configured BB account email, the token, and customer-specific bot properties.
6. The customer bot is installed from the Main Maker source. The Maker's `/start` sees `kap_customer_mode=true` and runs `Bot.importGit({ branch: "customer-referral-template", success: "/template_import_done" })`.
7. The customer branch replaces the cloned Maker commands with the standalone Referral + Force Join commands.
8. The import callback clears customer mode, sends the owner a confirmation button linking back to the Maker, and runs the customer template `/start`.
9. When the owner taps the confirmation button, the Maker updates that request to `template_imported`. This confirms the Git import callback ran; it is not a full uptime or runtime-health check. The Maker never reports LIVE based only on the `BBAdmin.installBot()` call.

## Required one-time Main Maker configuration

In the Main Maker bot's **Bot Properties**, add:

| Property | Type | Value |
|---|---|---|
| `kap_bb_owner_email` | String | Email used to sign in to the same Bots.Business account that owns the Main Maker |

Do not add a password or API key. This email identifies the BB account where customer bots are installed. The source Main Maker bot must be accessible to this account and must not be protected; BBAdmin refuses installation from protected source bots.

## Customer properties passed by the Maker

- `admin_id`: Telegram ID of the user who supplied the token
- `bot_username`: username supplied by that user
- `kap_theme`: `green_premium`, `blue_modern`, or `purple_royal`
- `kap_plan`: Free or Premium
- `kap_customer_mode`: true until the template branch imports
- `kap_template_import_started`: import guard
- `kap_template_import_status`: pending, then ready
- `kap_customer_template_branch`: customer-referral-template
- `kap_factory_username`: Main Maker bot username without @
- `kap_factory_request_id`: one-time request reference used by the confirmation button
- `referral_reward`: ₹1 default
- `daily_bonus`: ₹1 default
- `min_withdrawal`: ₹50 default
- `force_channels`: empty array until the owner configures channels

## Security handling

- The token is not stored in Maker User Properties or Bot Properties.
- The Maker only passes the token as the `token` argument to the native BBAdmin method.
- The incoming Telegram message is deleted immediately after receipt. Deletion can fail due to Telegram restrictions; the bot does not echo or log the token.
- The Maker accepts tokens only in a private chat and validates the basic BotFather token format.
- Do not paste BotFather tokens, BB passwords, or API keys into GitHub or ChatGPT.
- Telegram private chat is not a perfect secret vault; users should keep token messages deleted and revoke any token they believe was exposed.

## Known constraints

- `BBAdmin.installBot()` is an account-level installation action with source access, anti-abuse, and protected-bot restrictions. It does not return the new bot object to the next BJS line.
- `run_now: true` is a request; BB decides whether immediate execution is allowed. If the bot is installed but not started, start it in Bots.Business and then send /start in Telegram.
- BJS `Bot.importGit({ branch })` supports explicit branch selection. The standard mobile Git Sync screen uses the repository default branch.
- Git import replaces the destination command set and installed library list. This flow targets a newly installed clone only.
- The Maker can track that an install request was submitted, but it must not call the customer bot LIVE until a separate observable confirmation exists.
- BB properties and wallet resource operations are not a transactional financial ledger. Do not use the template to hold significant funds without concurrency and duplicate-action testing.
