/*CMD
  command: /create_token_info
  help: Show secure bot token connection status
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var plan = String(User.getProperty("kap_create_pending_plan", "") || "");
var botType = String(User.getProperty("kap_create_pending_type", "") || "");
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");
if (botType !== "referral_earning_force_join" || !theme || (plan !== "Free" && plan !== "Premium")) {
  Bot.sendMessage("⚠️ Complete bot type, theme and plan selection first with /create.");
  return;
}

Bot.sendMessage(
  "🔐 *Connect Your Telegram Bot*\\n\\n" +
  "Your selection is ready:\\n" +
  "• Type: Referral Earning + Force Join\\n" +
  "• Theme: " + theme.replace(/_/g, " ") + "\\n" +
  "• Plan: " + plan + "\\n\\n" +
  "⚠️ Secure token verification is not enabled yet. Do not send your BotFather token in this chat. A BotFather token gives full control of your Telegram bot.\\n\\n" +
  "The current Bots.Business BJS HTTP client does not validate HTTPS certificates, so it is not suitable for transmitting customer bot tokens to Telegram or an external API. No token has been collected and no customer bot has been activated.\\n\\n" +
  "The next implementation requirement is a certificate-validating secure backend for token verification and the BB account-side creation/import workflow."
);
