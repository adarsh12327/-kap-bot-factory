# KAP Bot Factory

KAP Bot Factory is a Telegram bot maker built around Bots.Business (BB) and one GitHub repository.

## Architecture

- **Main Maker Bot:** root `commands/` on `main`, stored and run in Bots.Business.
- **Customer template:** standalone root commands on branch `customer-referral-template`.
- **Customer install:** native `BBAdmin.installBot()` from the Main Maker bot.
- **Customer source import:** native `Bot.importGit({ branch: "customer-referral-template", success: "/template_import_done" })`.
- **Database:** Bots.Business bot/user properties and built-in Resources, scoped to each bot instance.
- No Vercel, Railway, Redis or external database is used by the agreed architecture.

## Main Maker user flow

1. `/create` — choose Referral Earning + Force Join.
2. Preview and apply Green Premium, Blue Modern or Purple Royal.
3. Select Free or Premium. Premium eligibility is checked against the Maker account's existing plan property.
4. Enter the customer bot username.
5. Send the BotFather token in the Maker's private chat.
6. The Maker requests Telegram to delete the token message and passes the token directly to native `BBAdmin.installBot()` in the current command execution. The raw token is not written to a User Property or Bot Property.
7. Open the created customer bot and press Start. The cloned bot imports the customer branch automatically.

The Maker reports **installation request submitted**, not LIVE. BBAdmin installation does not return the new bot object synchronously; a successful call alone is not proof that the customer bot is running.

## One-time Main Maker configuration

In the Main Maker's **Bot Properties**, add:

| Property | Type | Value |
|---|---|---|
| `owner_id` | String | Maker owner's Telegram user ID |
| `kap_bb_owner_email` | String | Email used to sign in to the same Bots.Business account that owns the Main Maker |

The source Main Maker bot must be accessible to this account and must not be protected. Do not store the BB account password or API key in these properties.

Use `/bb_setup` in the Maker's private chat to check this configuration.

## Customer template features

- Referral deep links and one-time rewards after force-join checks
- Multiple force-join channels
- Wallet balance and referral history
- Daily bonus, once per UTC calendar day
- Add/update UPI ID
- Withdrawal requests with balance reservation
- Admin approve/reject; rejected requests return reserved balance
- Admin channel management, broadcast, statistics and ban/unban
- Green, Blue and Purple menu label themes

The customer bot receives `admin_id`, `bot_username`, `kap_theme`, `kap_plan`, and default reward/withdrawal properties during BB installation.

## Source layout

- `commands/` — Main Maker commands imported into the Main Maker bot.
- `templates/first-bot/` — readable customer template source.
- `customer-referral-template` branch — standalone customer template in the repository root format required by BB Git import.
- `.github/workflows/bb-auto-import.yml` — imports Main Maker commands after changes on `main`.
- `.github/workflows/main-command-check.yml` — syntax checks Main Maker BJS files.
- `.github/workflows/customer-template-check.yml` on the customer branch — syntax checks customer BJS files.
- `docs/BB_NATIVE_INSTALL_FLOW.md` — native BB install and import flow.
- `docs/BB_API_INTEGRATION_READINESS.md` — current integration status.

## Security and testing notes

- Private Telegram chat is not a perfect secret vault. The Maker requests deletion of the token message and never echoes or stores the raw token in BB properties. If deletion fails, the user is warned to delete it manually.
- Never paste BotFather tokens, BB passwords or API keys into ChatGPT, GitHub source, screenshots or public logs.
- Use a disposable BotFather token for the first live installation test and revoke it after testing.
- `BBAdmin.installBot()` can be restricted by source access, protected-bot status or BB anti-abuse checks.
- `run_now: true` is a request; BB decides whether immediate execution is allowed. If the customer bot does not respond, start it in the Bots.Business app and then send /start again.
- Git import replaces the destination bot's commands and installed library list. It is only used on a newly installed customer clone.
- Wallet/resource updates are not a transactional financial ledger. Test duplicate and concurrent actions before using significant funds.
- Referral rewards and daily bonuses are internal wallet credits. Withdrawal approval does not send money; the admin must make the actual UPI payment separately.
- Telegram buttons can change labels, emojis and row layout, but cannot force arbitrary background colours.
