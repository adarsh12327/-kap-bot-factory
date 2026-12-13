# KAP Bot Factory

Telegram bot creation platform built for Bots.Business (BB).

## Current scope

This repository currently contains the **Main Maker Bot** only. The first release will support one customer-bot template. Additional bot makers can be added later without changing the main menu architecture.

## Platform

- Bots.Business (BB)
- BJS command scripts
- BB built-in storage/properties
- GitHub as source control

## Main Maker features

- Create New Bot
- My Bots
- Premium Plan
- Daily Bonus
- Refer & Earn
- My Account
- Help and Support
- Owner-only Admin Panel (after the owner Telegram ID is configured)

## Deployment note

Automatic installation of a template into a user's BotFather bot depends on a supported Bots.Business deployment/API workflow. Token validation and deployment must be implemented only after that workflow is verified. Never commit BotFather tokens, API keys, or other secrets to this repository.

## Import

Import this repository into Bots.Business using its Git import/sync feature. Test commands in a separate test bot before production use.
