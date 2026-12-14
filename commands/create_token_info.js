/*CMD
  command: /create_token_info
  help: Private-chat token setup status
  need_reply: false
CMD*/

Bot.sendMessage("🔐 **Private-chat token flow selected**\n\nKAP Bot Factory is being prepared to accept a BotFather token only in this Maker Bot's private chat.\n\n⚠️ Token intake is NOT active yet. Do not send a token until the backend is connected and the disposable test flow is verified. The bot must not save the raw token in BB User Properties, GitHub, or logs.\n\nCurrent status: Vercel health check is live; Telegram token verification and automatic BB deployment are still disabled.");
