# Bots.Business API integration readiness

This document records the current BB-only development boundary for KAP Bot Factory.

## Confirmed API capabilities

The official Bots.Business API v2 documentation lists account authentication, bot creation and listing, Git import tasks, and bot start/stop controls.

Official docs: https://dev.bots.business/

## Current test flow

1. The Maker Bot checks the selected template, theme and plan.
2. The Maker Bot asks for a BotFather token in the current Telegram chat.
3. It checks only the basic token text format.
4. It stores the token in that Maker Bot user's BB User Property named `kap_customer_bot_token`.
5. It replies with a status message without displaying or forwarding the token.

**This is a temporary test-only flow.** Use only a disposable test bot token that can be revoked. A Telegram chat message is not a secure production secret-entry method.

## BB API key property

The Main Maker Bot may have a private Bot Property named `bb_api_key` reserved for the account API key. The current source does not read or use it yet. Never put the key in GitHub, command source, bot replies, or screenshots.

## What is not implemented

The current token-input command does not:
- validate the token with Telegram's `getMe` endpoint;
- detect whether the token is already used;
- authenticate to the BB API;
- create a customer bot in BB;
- import `templates/first-bot/` into that customer bot;
- start the customer bot or verify it is running;
- roll back a failed deployment.

## Transport limitation

The documented BJS HTTP transport does not provide HTTPS certificate validation. Do not send the BB API key or BotFather token through that transport. Do not disable certificate checks as a workaround.

For now, keep testing inside Bots.Business and keep automatic activation marked as pending until a BB-native credential/API method with appropriate transport security is verified. Never use a real customer's token or a production BB API key for this test.


## December 2026 safety update

The Maker Bot `/create_token_info` command is now deliberately disabled. It no longer accepts or stores BotFather tokens. The earlier test-only property intake was not a deployment and must not be used for production credentials.

The customer template branch now contains an owner `/setup` command and `docs/BOT_DATA_ISOLATION.md`. BB bot properties, user properties, and wallet resources are logically scoped to each customer bot instance; this does not mean each bot gets a separate physical database server.

BB Git import deletes existing commands and uninstalls existing libraries in the destination bot. Use only a new disposable test bot for the first import. The current Vercel service is health-check-only; automatic BB API operations, durable replay protection, Telegram authentication, and verified failure cleanup remain unimplemented.
