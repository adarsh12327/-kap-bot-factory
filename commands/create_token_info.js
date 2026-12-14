/*CMD
  command: /create_token_info
  help: Token intake is temporarily disabled until secure deployment is ready
  need_reply: false
CMD*/

Bot.sendMessage("🔒 Secure token intake is temporarily disabled.\n\nThe earlier test flow only saved a token in a BB User Property; it did not verify or deploy a customer bot. Do not send a BotFather token here.\n\nKAP Bot Factory will accept a test token only after the secure handoff, Telegram verification, BB deployment, and failure cleanup have been implemented and tested.");
