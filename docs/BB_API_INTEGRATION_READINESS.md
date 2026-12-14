# Bots.Business API integration readiness

This document records the safe integration boundary for KAP Bot Factory.

## Confirmed API capabilities

The official Bots.Business API v2 documentation lists:
- `POST /v2/auth/sign_in` for account authentication.
- Bot creation and bot listing.
- Git import tasks.
- Bot start/stop controls.

Official docs: https://dev.bots.business/

## Intended deployment sequence

1. The Maker Bot validates that the user selected a supported template, theme and plan.
2. A trusted integration service receives a customer BotFather token through a protected secret-input flow.
3. That service validates the token with Telegram's `getMe` endpoint.
4. It creates the customer bot in the authorized Bots.Business account.
5. It starts a Git import task for the dedicated customer-template source (never the Maker Bot root).
6. It checks the import result, starts the new bot, and records the returned bot ID and username.
7. On failure, it stops/cleans up the incomplete bot and reports a safe error without printing secrets.

## Security blocker — do not bypass

The Maker Bot runs BJS inside Bots.Business. The documented BJS HTTP client does not provide the certificate-validation guarantees required for sending high-value credentials. Therefore:

- Do not send a BB API key or BotFather token from BJS HTTP requests.
- Do not collect BotFather tokens in ordinary Telegram chat messages.
- Do not place credentials in this repository, command source, GitHub Actions logs, bot replies, or public issue reports.
- Do not disable TLS certificate checks as a workaround.

A BB API key is an account credential. It must be held only by a trusted component with certificate-validated HTTPS, restricted access, and secret storage. The same applies to customer BotFather tokens.

## Current implementation status

The repository currently contains the Maker Bot wizard and a separate customer template. The following are **not implemented**: secure token intake, Telegram token validation, duplicate-token protection, BB API authentication, BB bot creation, customer-template Git import, activation, rollback, and end-to-end deployment tests.

## What is required before activation can be implemented

A trusted execution location is required for the API calls. If the project must run entirely inside BJS with no external trusted service, do not enable automatic token intake or claim that a customer bot is live. Continue using the manual Bots.Business import workflow until Bots.Business provides a documented secure credential/request mechanism suitable for this use case.

Never use a real customer token or production BB API key in test logs.
