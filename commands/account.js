/*CMD
  command: /account
  help: View your account
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

Bot.sendMessage(
  "📊 *My Account*\n\n" +
  "🆔 User ID: `" + user.telegramid + "`\n" +
  "👤 Name: " + (user.first_name || "User") + "\n" +
  "💎 Plan: Free\n" +
  "🤖 Created Bots: 0"
);
