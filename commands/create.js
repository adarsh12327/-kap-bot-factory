/*CMD
  command: /create
  help: Start creating a customer bot
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var creationEnabled = Bot.getProperty("creation_enabled", false);
if (creationEnabled !== true) {
  Bot.sendMessage(
    "🚀 *Create New Bot*\n\n" +
    "The first bot template is being prepared. Bot creation is temporarily closed.\n\n" +
    "When setup is complete, you will be able to connect a Telegram bot that you own and install the template.\n\n" +
    "⚠️ Do not send your BotFather token in this chat while creation is disabled."
  );
  return;
}

Bot.sendMessage(
  "🚀 *Bot creation is not yet connected.*\n\n" +
  "The owner must finish and test the Bots.Business deployment connection before token submission can be enabled.\n\n" +
  "For your safety, this bot will not collect or store BotFather tokens until secure deployment is verified."
);
