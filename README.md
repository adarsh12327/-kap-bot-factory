# KAP Bot Factory

Main Maker runs in Bots.Business. Each customer model has its own isolated, unprotected BB template source bot and its own source branch. The Main Maker selects a model ID and resolves its source from BB Bot Properties before calling `BBAdmin.installBot()`.

## Model and theme routing
- Model-level source property: `kap_template_source_<model_id>`
- Theme-specific source property (takes priority): `kap_template_source_<model_id>_<theme_id>`
- First model: `referral_earning_force_join`
- First model branch: `customer-referral-template`
- Legacy source fallback: `kap_customer_template_source_bot_id`
- Current themes: `green_premium`, `blue_modern`, `purple_royal`

If a theme needs its own code, provision a separate BB source bot for that model/theme, import the correct code branch into it, and set its theme-specific source property. If no theme-specific source is configured, the Maker falls back to the model-level source and passes `kap_theme` as a configuration property.

## Customer installation
1. Customer chooses a registered bot model, theme and plan.
2. Main Maker resolves the matching theme-specific source, then model-level source.
3. Customer enters bot username and sends the BotFather token in private chat.
4. Main Maker passes the token directly to `BBAdmin.installBot()` with the selected model, theme, plan and customer admin ID.
5. The selected template is cloned and BB is asked to start it.
6. Customer data remains in that customer bot's BB properties and Resources. GitHub stores source code only; no external database or hosting service is used.

The Maker reports **installation request submitted**, not LIVE. `run_now: true` is a launch request, not a guarantee. Verify the customer bot's first `/start`.

## Register a new model
1. Create a separate customer model branch with its own root `commands/`.
2. Create a dedicated, unprotected BB source bot in the same BB account.
3. Import only that model's branch into its source bot and test `/start`.
4. Add Main Maker property `kap_template_source_<model_id>` with the source bot's numeric BB ID.
5. Add the model ID to `supportedTypes` in `commands/create_token_input.js` and add its selection/theme commands.
6. Add the branch to syntax checks and `templates/registry.json`.

Never import a customer model branch into Main Maker: BB Git import replaces destination commands and installed libraries.

## Security
Never put BotFather tokens, BB passwords or API keys in GitHub or ChatGPT. The token is passed directly to the native installer and is not saved in Maker properties. If Telegram message deletion fails, delete the token message manually and revoke/regenerate it if exposed.
