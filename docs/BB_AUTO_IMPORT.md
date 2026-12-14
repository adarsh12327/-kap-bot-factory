# Bots.Business automatic import

## What this workflow does

- A push to `main` that changes `commands/**` triggers a Git import task for the configured Main Maker Bot.
- A manual run is available from GitHub Actions → **Bots.Business auto import** → **Run workflow**.
- It calls the official BB API endpoint:
  `POST https://api.bots.business/v2/bots/{id}/git_import_tasks?api_key=...`
- The API's documented success response is `{"result":"ok"}`. This confirms task acceptance, not that every command has finished importing or that the bot is running.

## One-time GitHub setup

In the repository **Settings → Secrets and variables → Actions → New repository secret**, add:

1. `BB_API_KEY`: the Bots.Business API key from the account that owns the Main Maker Bot.
2. `BB_MAIN_BOT_ID`: numeric ID of the Main Maker Bot (not its Telegram username).

Never put either value in source files, commit messages, screenshots, or chat messages.

## Bots.Business prerequisite

The Main Maker Bot must already have the correct Git remote configured in Bots.Business and that remote must point to this repository's `main` branch. The API import endpoint imports the remote configured for that bot; this workflow does not set or change the bot's Git remote.

## Scope and limitations

- This workflow syncs the Main Maker Bot only. It does not create customer bots.
- Customer bot creation needs a separate authenticated backend flow that creates a BB bot, configures the customer's bot token safely, assigns the correct template Git remote/branch, triggers import, checks completion, and starts the bot.
- Do not use the repository root as a customer template. The customer template is under `templates/first-bot/`; BB's import endpoint must be proven to support the intended subdirectory/branch before customer automation is enabled.
- Do not auto-start the Main Maker Bot on every code import. Importing code and changing runtime status are separate operations.
- A successful API response means the import task was accepted, not that the task completed successfully. Verify commands and bot status in BB after the first manual workflow run.

## Official API references

- [Bots.Business API v2](https://dev.bots.business/)
- [Git import](https://dev.bots.business/git-import-23599824e0)
- [Start or Stop bot](https://dev.bots.business/start-or-stop-bot-23599819e0)
