/*CMD
  command: /create_token_info
  help: Customer bot deployment readiness
  need_reply: false
CMD*/
var list = User.getProperty("kap_created_bots", []);
if (!Array.isArray(list)) list = [];
var latest = list.length ? list[list.length - 1] : {};
var botType = User.getProperty("kap_create_pending_type", "") || (latest.username ? "referral_earning_force_join" : "");
var theme = User.getProperty("kap_create_selected_theme", "") || String(latest.theme || "");
var plan = User.getProperty("kap_create_pending_plan", "") || String(latest.plan || "");
var username = String(latest.username || "");
var status = String(latest.status || User.getProperty("kap_customer_deploy_status", "not_started") || "not_started");
var statusText = status === "bot_started" ? "Customer bot responded to /start" :
  status === "install_requested" ? "BB install request submitted — waiting for first /start" :
  status === "failed" ? "Failed — check BB error log" : "Not deployed";
var sourceBotId = Number(Bot.getProperty("kap_template_source_" + botType + "_" + theme, 0));
if (!sourceBotId) sourceBotId = Number(Bot.getProperty("kap_template_source_" + botType, 0));
if (!sourceBotId && botType === "referral_earning_force_join") sourceBotId = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
Bot.sendMessage(
  "🔐 *Bot Connection Status*\n\n" +
  "Template: " + (botType === "referral_earning_force_join" ? "Referral Earning + Force Join" : "Not selected") + "\n" +
  "Customer bot: " + (username ? "@" + username : "Not selected") + "\n" +
  "Theme: " + (theme ? theme.replace(/_/g, " ") : "Not selected") + "\n" +
  "Plan: " + (plan || "Not selected") + "\n" +
  "Deployment: " + statusText + "\n\n" +
  "📌 *Current architecture*\n" +
  "• Main Maker + database: Bots.Business\n" +
  "• Customer install: BBAdmin.installBot()\n" +
  "• Customer source: prepared BB template bot (ID " + (sourceBotId || "not configured") + ")\n" +
  "• Customer first /start: direct response + Maker confirmation\n\n" +
  "No external server or database is used. The Maker does not store the BotFather token in User Properties. Use /mybots to view installation requests."
);
