/*CMD
  command: /help
  help: How to use KAP Bot Factory
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

Bot.sendMessage(
  "📚 *How to Use KAP Bot Factory*\n\n" +
  "1. Open *Create New Bot*.\n" +
  "2. Follow the setup instructions when bot creation is enabled.\n" +
  "3. Your connected bot will appear in *My Bots* after successful deployment.\n" +
  "4. Use *My Account* to check your plan and points.\n\n" +
  "⚠️ Only connect bots that you own or are authorized to manage. Never share a BotFather token publicly."
);
