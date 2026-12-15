# KAP Referral Earning Bot — Customer Template

This is the first customer-bot template for KAP Bot Factory. It runs inside the customer's own Bots.Business bot and uses that bot's built-in properties and Resources library.

## Included features

- Referral deep links and one-time rewards after successful force-join verification
- Self-referral prevention and referral history
- Wallet balance and successful-referral count
- Multiple configurable force-join channels
- Admin channel management, statistics, ban/unban and broadcast
- Daily bonus with one claim per UTC calendar day
- User UPI ID storage and withdrawal request queue
- Admin approval/rejection; rejected reserved balance is returned
- Three menu label themes: Green Premium, Blue Modern and Purple Royal

## Required Bot Properties

Set these in the customer's bot's **Bot Properties**. Never put private values in GitHub.

| Property | Value |
|---|---|
| `admin_id` | Customer bot owner's numeric Telegram ID |
| `bot_username` | Customer bot username without @ |
| `kap_theme` | `green_premium`, `blue_modern`, or `purple_royal`; defaults to Green Premium |
| `referral_reward` | Optional; default ₹1 |
| `daily_bonus` | Optional; default ₹1 |
| `min_withdrawal` | Optional; default ₹50 |
| `force_channels` | Managed through admin commands; starts empty |

## First-time setup

1. KAP Bot Factory installs this template from a dedicated, unprotected Customer Template Source Bot using the native BB installer. The customer bot receives this template's commands directly; it does not clone the Main Maker.
2. Run /setup from the configured owner account to initialize defaults.
3. Add this bot as an administrator in every force-join channel.
4. Add channels using /addchannel @channel https://t.me/channel.
5. Set the menu theme using `/settheme green_premium`, `/settheme blue_modern`, or `/settheme purple_royal`.
6. Test with a separate Telegram account before inviting users.

Manual import into the dedicated Customer Template Source Bot or a disposable test bot is supported. Import only this customer template, never the Main Maker root. The source bot must be accessible to the same BB account used by the Maker.

## User menu

- Balance
- Refer & Earn
- Daily Bonus
- Withdraw
- Add UPI
- My Referrals
- My Withdrawals
- Help

## User commands

- `/start` — start bot and verify required channels
- `/checkjoin` — retry membership check
- `/menu` — main menu
- `/balance` — wallet
- `/refer` — personal referral link
- `/referrals` — referral summary
- `/bonus` — claim daily bonus
- `/addupi UPI_ID` — save or update UPI ID
- `/withdraw AMOUNT` — submit a withdrawal request using the saved UPI ID
- `/mywithdrawals` — withdrawal status
- `/help` — instructions

## Admin commands

- `/admin` — admin menu
- `/settheme green_premium|blue_modern|purple_royal`
- `/addchannel @channel https://t.me/channel`
- `/channels`
- `/removechannel NUMBER`
- `/setreward AMOUNT`
- `/setbonus AMOUNT`
- `/setminwithdraw AMOUNT`
- `/stats`
- `/approve REQUEST_ID`
- `/reject REQUEST_ID`
- `/broadcast MESSAGE`
- `/ban TELEGRAM_USER_ID`
- `/unban TELEGRAM_USER_ID`

## Important operational notes

- The bot must be an administrator in every force-join channel for reliable membership checks.
- Membership is checked on start and when the user presses the join-check button; departures are not monitored continuously.
- Referral rewards and daily bonuses are internal wallet credits, not automatic bank/UPI payouts.
- Admin approval records approval; the admin must send the actual payment separately.
- UPI IDs are personal data. Only collect them when needed and restrict access to the bot's admin account.
- Customer data is stored in the customer's own BB bot properties and user properties, separate from the Main Maker bot's properties.
- Test every command on a private test bot before production.
