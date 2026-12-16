# KAP Bot Factory — native Bots.Business template installation

## Separation of code
- Main Maker commands live on the `main` branch and are imported only into Main Maker.
- Every customer bot model has its own Git branch and dedicated, unprotected BB source bot.
- Main Maker routes to the selected model's BB source ID and calls `BBAdmin.installBot()`.
- Customer bot data stays inside its own BB bot properties and Resources.
- GitHub stores code only. No paid external hosting or database is used.

## Current first model
- Model ID: `referral_earning_force_join`
- Branch: `customer-referral-template`
- Preferred Main Maker property: `kap_template_source_referral_earning_force_join`
- Legacy fallback: `kap_customer_template_source_bot_id`
- Supported themes: `green_premium`, `blue_modern`, `purple_royal`

## Customer installation
1. Select model, theme and plan in Main Maker.
2. Enter the customer bot username.
3. Main Maker opens a plain-text username intake state, then a plain-text token intake state. Neither step creates a `need_reply` waiter.
4. One `*` text handler routes the next non-command message to the active wizard step. It validates the username/token, closes that step before proceeding, and resolves the matching BB source ID before installation.
5. The handler calls `BBAdmin.installBot()` once for the token message, passing the selected model, theme, plan and customer admin ID. Message ID and BotFather bot ID claims block repeat submissions; uncertain installs remain locked.
6. The customer bot receives the complete model code from its source bot. Its first `/start` responds directly; it does not import the Main Maker code.
7. `run_now: true` is only a launch request. The API checker locates the newly installed bot by BotFather ID and request time, calls the documented start endpoint if needed, and reports LIVE only when BB returns `status: works`.

## Add a new model
1. Create a new customer model branch with its own root `commands/` and bot metadata.
2. Create a dedicated BB source bot in the same BB account.
3. Import that model branch into its source bot only.
4. Test `/start`, menu and admin commands; keep the source unprotected.
5. Add Main Maker Bot Property `kap_template_source_<model_id>` with the source bot's numeric BB ID.
6. Add the model ID to Main Maker's model allowlist and selection wizard.
7. Add its branch to template syntax checks and update `templates/registry.json`.

## Themes
Themes are currently passed as the `kap_theme` bot property and rendered by the selected model's commands. For theme-specific command code, provision a separate source bot for that model/theme combination and route to it before falling back to the model-level source.

## Safety
Never store BotFather tokens in GitHub, BB properties, or logs. The token is passed directly to the native installer and the Maker requests deletion of the incoming Telegram message. If deletion fails, delete it manually and revoke/regenerate it if exposed.

BB Git import replaces destination commands and installed libraries. Never import a customer model branch into Main Maker.


## Main Maker command synchronization

Do not run the additive Bots.Business Git-import workflow repeatedly against the existing Main Maker. Re-importing the same repository created duplicate command records, including duplicate `*` text handlers. The duplicate handlers could process the same customer token more than once.

The old Git-import workflow is paused. `.github/workflows/bb-command-sync.yml` now synchronizes the 40 tracked Main Maker commands through the BB Commands API: update the newest matching command, create only missing commands, and remove only older duplicate rows for those tracked command names. It verifies that every tracked command exists exactly once. It does not delete or recreate the Main Maker bot.
