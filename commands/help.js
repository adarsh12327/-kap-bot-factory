/*CMD
  command: /help
  help: How to use KAP Bot Factory
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/
var accessUserId = String(user.telegramid);
var accessOwnerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + accessUserId, false) === true && accessUserId !== accessOwnerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted. Contact support if you believe this is a mistake.");
  return;
}

Bot.sendMessage(
  "📚 *How to Use KAP Bot Factory*\n\n" +
  "1. Open *Create New Bot*.\n" +
  "2. Select the bot type, theme and Free/Premium plan.\n" +
  "3. Enter your BotFather bot username.\n" +
  "4. Send that bot's token only in this private Maker chat.\n" +
  "5. Open your new customer bot and send /start to confirm it responds.\n" +
  "6. Use *My Bots* to check installation status and *My Account* to view your plan and points.\n\n" +
  "⚠️ Connect only bots you own or are authorized to manage. Never share a BotFather token publicly or with anyone."
);
