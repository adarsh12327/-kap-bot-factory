# KAP Bot Factory — Native Bots.Business customer installation

## Correct installation architecture

All customer bots and their data remain inside Bots.Business. GitHub stores source code only. No Vercel, Railway, Redis, or external database is used for customer runtime data.

1. The customer selects Referral Earning + Force Join, a theme, and a plan in the Main Maker.
2. The customer sends the BotFather token in the Maker's private chat. The Maker requests deletion of that Telegram message and does not save the token in its properties.
3. The Maker calls the documented native `BBAdmin.installBot()` method using the **dedicated Customer Template Source Bot ID**, the configured BB account email, the token, and customer-specific properties.
4. The Customer Template Source Bot must already contain the commands from the `customer-referral-template` Git branch. The new customer bot therefore receives the customer template directly; it does not first clone the Main Maker and does not need to import the branch on its first /start.
5. The Maker requests immediate launch with `run_now: true`. Bots.Business decides whether immediate execution is allowed, so the request is not a guarantee.
6. The customer opens the bot and sends /start. If it does not respond, the bot may need to be started from the Bots.Business dashboard.
7. The Maker records only that installation was requested. It must not report LIVE without a separate, observable confirmation.

## One-time Main Maker Bot Properties

Keep the existing property:

| Property | Type | Value |
|---|---|---|
| `kap_bb_owner_email` | String | Email used to sign in to the same Bots.Business account that owns the source bot |

Add this property:

| Property | Type | Value |
|---|---|---|
| `kap_customer_template_source_bot_id` | String or Number | ID of the separate, unprotected Customer Template Source Bot |

**Do not set this to Main Maker ID 3016437.** The dedicated source bot must be accessible to the same BB account and must not be protected. Import the `customer-referral-template` branch into that source bot before using it. Verify its /start and customer commands first.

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
- The token is only passed to the native BBAdmin installation call; it is not written to Maker User Properties or Bot Properties.
- Telegram message deletion can fail. If the token message remains visible, delete it manually and revoke/regenerate the token if it may have been exposed.
- The Maker accepts tokens only in a private chat and validates the basic BotFather token format.

## Known Bots.Business constraints

- `BBAdmin.installBot()` does not return the newly installed bot object synchronously.
- `run_now: true` is a launch request, not a guarantee. The BB backend decides whether immediate execution is permitted.
- The Maker cannot reliably confirm a customer bot's live status from the install call alone.
- Git import replaces all commands and installed libraries in the destination bot. Only import the customer branch into the dedicated source bot or a disposable test bot, never into Main Maker.
- Customer balances are internal BB properties/resources, not automatic bank or UPI payouts. Test duplicate actions and withdrawal handling before production.
