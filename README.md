# KAP Bot Factory

Main Maker runs in Bots.Business. Each customer model has its own isolated, unprotected BB template source bot and its own source branch. The Main Maker selects a model ID, resolves `kap_template_source_<model_id>`, and calls `BBAdmin.installBot()` with that model's source bot ID.

Themes are model-specific settings passed as customer bot properties. Customer bot data stays in that customer's BB bot properties and Resources. GitHub stores source code only; no external database or hosting service is part of this design.

## Register a model
1. Create a dedicated BB source bot for the model in the same BB account.
2. Import only that model's branch into the source bot and test `/start`.
3. Keep the source bot unprotected.
4. Add Main Maker Bot Property `kap_template_source_<model_id>` with the source bot's numeric BB ID.
5. Add the model ID to the Main Maker selection allowlist and theme choices.
6. Add the model branch to syntax checks.

Never import a customer branch into the Main Maker: BB Git import replaces destination commands and libraries.

## First model
- ID: `referral_earning_force_join`
- Branch: `customer-referral-template`
- Source property: `kap_template_source_referral_earning_force_join`
- Legacy fallback: `kap_customer_template_source_bot_id`
- Themes: `green_premium`, `blue_modern`, `purple_royal`

Bot tokens must never be committed to GitHub or saved in Maker properties. `run_now: true` is a launch request, not a guarantee; verify the customer's first `/start`.