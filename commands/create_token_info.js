/*CMD
  command: /create_token_info
  help: Customer bot deployment readiness
  need_reply: false
CMD*/
var botType = User.getProperty("kap_create_pending_type", "");
var theme = User.getProperty("kap_create_selected_theme", "");
var plan = User.getProperty("kap_create_pending_plan", "");
var status = String(User.getProperty("kap_customer_deploy_status", "not_started") || "not_started");
var statusText = status === "live" ? "LIVE" : (status === "failed" ? "Failed — see support" : "Not deployed");

Bot.sendMessage(
  "🔐 *Bot Connection Status*\n\n" +
  "Template: " + (botType === "referral_earning_force_join" ? "Referral Earning + Force Join" : "Not selected") + "\n" +
  "Theme: " + (theme ? theme.replace(/_/g, " ") : "Not selected") + "\n" +
  "Plan: " + (plan || "Not selected") + "\n" +
  "Deployment: " + statusText + "\n\n" +
  "📌 *Current architecture*\n" +
  "• Main Maker + database: Bots.Business\n" +
  "• Source code: GitHub → automatic BB import\n" +
  "• Customer template: Referral + Force Join\n\n" +
  "⚠️ Customer token intake and automatic deployment are still disabled. Do not send a BotFather token. The official BB BJS HTTP documentation says its current HTTPS transport does not validate server certificates, so it must not carry bot tokens or API keys. We will only enable the BB API connection after a supported secure transport is available and tested."
);
