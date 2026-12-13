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
    "✅ The first customer template (Referral Earning + Force Join) is now prepared in the GitHub source.\n\n" +
    "⚙️ Automatic BotFather token connection and template deployment are not enabled yet. The secure Bots.Business import workflow still needs to be connected and tested.\n\n" +
    "🔐 Never send your BotFather token in this chat or in a public group."
  );
  return;
}

Bot.sendMessage(
  "⚠️ Creation is still locked until the secure token-handling and deployment workflow has been verified. Please try again later."
);
