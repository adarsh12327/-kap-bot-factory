# Bots.Business template integration readiness

## Architecture
The Main Maker Bot runs in Bots.Business. Each customer bot model has its own dedicated, unprotected BB source bot. The Main Maker selects a model ID and calls native `BBAdmin.installBot()` with that model's source bot ID. Each installed customer bot has its own BB properties and Resources. GitHub stores source code only; no external server or database is used.

## Current registered model
- Model ID: `referral_earning_force_join`
- Source branch: `customer-referral-template`
- Preferred Main Maker property: `kap_template_source_referral_earning_force_join`
- Backward-compatible property: `kap_customer_template_source_bot_id`
- Themes: `green_premium`, `blue_modern`, `purple_royal`
- Registry manifest: `templates/registry.json`

## Installation flow
1. Customer chooses a registered model, theme and plan.
2. Customer enters bot username and sends the BotFather token in private chat.
3. Main Maker validates the selected model and resolves its BB source property.
4. Main Maker passes the token directly to `BBAdmin.installBot()` with admin ID, model ID, theme, plan and defaults.
5. The customer bot is cloned from that model's dedicated BB source bot.
6. `run_now: true` requests launch but does not guarantee it. The Maker reports install requested until the customer bot responds to `/start`.

## Register another model
1. Create a dedicated BB source bot in the same BB account.
2. Import the new model's branch into that source bot; do not import it into Main Maker.
3. Test the source bot's `/start` and main menu.
4. Keep the source unprotected.
5. Add Main Maker Bot Property `kap_template_source_<model_id>` with the numeric source bot ID.
6. Add the model ID to the allowlist in `commands/create_token_input.js` and add its selection command/theme options.
7. Add the branch to the template syntax workflow and document it in `templates/registry.json`.

Theme-specific source routing is implemented. The installer first checks `kap_template_source_<model_id>_<theme_id>`, then falls back to `kap_template_source_<model_id>`, and finally uses the legacy Referral source property. If a theme needs different command logic, create a dedicated, unprotected BB source bot for that model/theme and set its theme-specific property. The selected `kap_theme` is also passed to the customer bot as a property.

## Required Main Maker properties
- `owner_id`: approved Maker owner Telegram ID.
- `kap_bb_owner_email`: sign-in email for the BB account owning Maker and template source bots.
- `bot_username`: Main Maker username without @.
- `kap_template_source_referral_earning_force_join`: numeric ID of the separate, unprotected Referral template source. The legacy property remains a fallback.

## Security
- Never put BotFather tokens, BB passwords or API keys in GitHub or ChatGPT.
- Token is passed directly to the BB native installer and not saved in Maker User/Bot properties.
- If Telegram message deletion fails, delete it manually and revoke/regenerate a token if exposed.
- Never print tokens in logs or status messages.

## Verification boundary
GitHub syntax checks verify JavaScript syntax only. GitHub Actions cannot prove BB clone creation, auto-launch, Telegram replies, or BB runtime Error Log. Those require a live test in Bots.Business with a disposable BotFather token.
