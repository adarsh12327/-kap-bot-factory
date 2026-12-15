# Bots.Business integration status

This project uses Bots.Business for the Main Maker, customer bot hosting, and all customer data. GitHub stores source code only. No Vercel, Railway, Redis, or external database is used for the agreed runtime.

## Current installation architecture

1. A separate, unprotected Customer Template Source Bot is prepared in the same Bots.Business account.
2. Import the `customer-referral-template` branch into that source bot and verify its /start, menu, force-join and admin commands.
3. Set Main Maker Bot Property `kap_customer_template_source_bot_id` to that source bot's numeric ID.
4. A customer selects the template, theme and plan, then sends their BotFather token in the Maker's private chat.
5. Main Maker calls `BBAdmin.installBot()` exactly once in `commands/create_token_input.js`, using the prepared source bot ID and customer properties.
6. The customer bot already contains the full template. Its first /start does not run Git import; it responds normally and sends a one-time confirmation to the Maker.
7. Main Maker records `bot_started` only after the customer bot sends the confirmation link and the owner opens it. `run_now: true` is a launch request, not a guarantee.

## Required Main Maker Bot Properties

| Property | Type | Value |
|---|---|---|
| `owner_id` | String | Approved Maker owner Telegram ID |
| `kap_bb_owner_email` | String | Email used to sign in to the Bots.Business account that owns both source and Maker bots |
| `bot_username` | String | Main Maker Telegram username without @ |
| `kap_customer_template_source_bot_id` | String or Number | ID of the separate, unprotected Customer Template Source Bot |

Do not set the template source ID to the Main Maker ID. The customer template source must already contain the complete `customer-referral-template` branch and be accessible to the same BB account.

## Customer properties passed by the Maker

- `admin_id`: Telegram ID of the user who supplied the token
- `bot_username`: customer bot username
- `kap_theme`: `green_premium`, `blue_modern`, or `purple_royal`
- `kap_plan`: Free or Premium
- `referral_reward`: ₹1 default
- `daily_bonus`: ₹1 default
- `min_withdrawal`: ₹50 default
- `force_channels`: empty array until the owner configures channels
- `kap_factory_username`: Main Maker username without @
- `kap_factory_request_id`: request reference

## Security handling

- Never put BotFather tokens, BB passwords, or API keys in GitHub or ChatGPT.
- The token is passed directly to the native BBAdmin installation call and is not saved in Maker User Properties or Bot Properties.
- Telegram message deletion can fail. If the token message remains visible, delete it manually and revoke/regenerate the token if it may have been exposed.
- The Maker accepts tokens only in a private chat and validates the basic BotFather token format.
- A Bot Properties key named `kap_bb_api_key` is not required by this native BBAdmin installation flow. The GitHub Actions secret `BB_API_KEY` is separate and is used only by the Main Maker Git auto-import workflow.

## Known Bots.Business constraints

- `BBAdmin.installBot()` does not return the newly installed bot object synchronously.
- `run_now: true` is a launch request, not a guarantee. BB decides whether immediate execution is permitted.
- The Maker must not claim LIVE from the install call alone. The first customer /start confirmation is the observable signal used by this project.
- Git import replaces all commands and installed libraries in the destination bot. Import the customer branch only into the dedicated template source bot or a disposable test bot, never into Main Maker.
- Customer balances are internal BB properties/resources, not automatic bank or UPI payouts. Test duplicate actions and withdrawal handling before production.

## Current verification boundary

GitHub Actions can verify JavaScript syntax and that the Main Maker Git import request is accepted. It cannot verify the actual BB clone count, customer bot launch, Telegram replies, or runtime Error Log. Those require a real Bots.Business test bot and the BB Error Log.
