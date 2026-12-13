# KAP Referral Earning Bot — Customer Template

This is the first customer-bot template for KAP Bot Factory. It is separate from the Main Maker Bot source.

## Included features

- Referral deep links: `https://t.me/BOT_USERNAME?start=ref_USER_ID`
- Referral credit only after a new user passes every configured force-join check
- One-time referral reward per newly registered user
- Self-referral prevention
- Wallet balance and successful-referral count
- Multiple configurable force-join channels
- Admin channel add/remove/list commands
- Configurable referral reward and minimum withdrawal
- Withdrawal request queue, approve/reject commands
- Admin statistics and private-chat broadcast
- Admin user ban/unban commands

## Required Bot Properties

Set these in the customer's bot's **Bot Properties**. Do not put private values in GitHub.

| Property | Value |
|---|---|
| `admin_id` | Customer bot owner's numeric Telegram ID |
| `bot_username` | Customer bot username without @ |
| `referral_reward` | Optional; default ₹1 |
| `min_withdrawal` | Optional; default ₹50 |
| `force_channels` | Managed through admin commands; starts empty |

## First-time setup

1. Create a Telegram bot with BotFather.
2. Add this template to that bot through the supported Bots.Business Git import workflow.
3. Set `admin_id` and `bot_username` in Bot Properties.
4. Add the bot as an administrator in each channel that will be force-joined. Telegram's getChatMember check for other users requires the bot to be an administrator in the channel.
5. Add channels using `/addchannel @channel https://t.me/channel`.
6. Test with a separate Telegram account before inviting users.

## User commands

- `/start` — start bot and verify required channels
- `/checkjoin` — retry membership check
- `/menu` — main menu
- `/balance` — wallet
- `/refer` — personal referral link
- `/referrals` — referral summary
- `/withdraw AMOUNT PAYMENT_DETAILS` — submit withdrawal request
- `/mywithdrawals` — withdrawal status
- `/help` — instructions

## Admin commands

- `/admin` — admin menu
- `/addchannel @channel https://t.me/channel`
- `/channels`
- `/removechannel NUMBER`
- `/setreward AMOUNT`
- `/setminwithdraw AMOUNT`
- `/stats`
- `/approve REQUEST_ID`
- `/reject REQUEST_ID`
- `/broadcast MESSAGE`
- `/ban TELEGRAM_USER_ID`
- `/unban TELEGRAM_USER_ID`

## Important operational notes

- The bot must be an administrator in every force-join channel for reliable membership checks.
- Channel membership is checked on start and when the user presses the join-check button. The template does not continuously monitor channel departures.
- Referral rewards are internal wallet credits only. They are not automatic bank/UPI payouts.
- Admin approval marks the request approved and deducts the internal balance; the actual payment must be sent separately by the admin.
- Withdrawal payment details are stored in the bot's properties. Collect only the minimum details needed and protect access to the bot's admin account.
- The initial template uses Bots.Business built-in properties and its Resources library. Test every command on a private test bot before production.
- The Main Maker's automatic bot creation/import pipeline is separate and must be integrated and verified before customer self-service creation is enabled.
