/*CMD
  command: /create_token_info
  help: Learn where to get a Telegram bot token
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

Bot.sendMessage(
  "🔐 *Where to get your Bot Token*\n\n" +
  "1. Open Telegram and search for @BotFather.\n" +
  "2. Open the verified BotFather account.\n" +
  "3. Send /mybots and select your bot.\n" +
  "4. Open API Token and copy the token.\n\n" +
  "⚠️ Never share your token with anyone or paste it into a normal chat. Anyone with the token can control your bot.\n\n" +
  "🔧 Secure HTTPS token entry and verified deployment are still under development. This page does not accept tokens."
);
