/*CMD
  command: /create_token_info
  help: Private-chat token setup status
  need_reply: false
CMD*/

var botType = User.getProperty("kap_create_pending_type", "");
var theme = User.getProperty("kap_create_selected_theme", "");
var plan = User.getProperty("kap_create_pending_plan", "");

Bot.sendMessage(
  "🔐 *Bot Connection Status*\n\n" +
  "Selected template: " + (botType === "referral_earning_force_join" ? "Referral Earning + Force Join" : "Not selected") + "\n" +
  "Theme: " + (theme ? theme.replace(/_/g, " ") : "Not selected") + "\n" +
  "Plan: " + (plan || "Not selected") + "\n\n" +
  "📌 *Current setup*\n" +
  "• Main Maker Bot: Bots.Business\n" +
  "• Database: Bots.Business properties\n" +
  "• Source code: GitHub → automatic BB import\n\n" +
  "⚠️ Customer BotFather token connection is not implemented yet. Do not send a token. The next step is to complete and test customer-bot creation through the supported Bots.Business API without changing the Main Maker database."
);
