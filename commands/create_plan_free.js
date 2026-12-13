/*CMD
  command: /create_plan_free
  help: Continue bot creation with Free plan
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var theme = User.getProperty("kap_create_selected_theme", "");
if (!theme) {
  Bot.sendMessage("⚠️ Select and apply a theme first using /create.");
  return;
}
User.setProperty("kap_create_pending_plan", "Free", "string");
Bot.sendMessage(
  "🆓 *Free Plan Selected*\n\n" +
  "Your selected theme is saved for this setup.\n\n" +
  "Next: connect your Telegram bot securely.\n\n" +
  "⚠️ Secure token connection and automatic Bots.Business deployment are not integrated yet. Do not send your BotFather token in this chat.\n\n" +
  "Use /create_token_info to read where to find your token."
);
