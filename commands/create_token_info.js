/*CMD
  command: /create_token_info
  help: Customer bot deployment readiness
  need_reply: false
CMD*/
var botType = User.getProperty("kap_create_pending_type", "");
var theme = User.getProperty("kap_create_selected_theme", "");
var plan = User.getProperty("kap_create_pending_plan", "");
var status = String(User.getProperty("kap_customer_deploy_status", "not_started") || "not_started");
var statusText = status === "template_imported" ? "Template import confirmed by customer bot" :
  status === "ready" ? "Template imported" :
  status === "install_requested" ? "BB install request submitted — not yet verified" :
  status === "failed" ? "Failed — check BB error log" : "Not deployed";
Bot.sendMessage(
  "🔐 *Bot Connection Status*\n\n" +
  "Template: " + (botType === "referral_earning_force_join" ? "Referral Earning + Force Join" : "Not selected") + "\n" +
  "Theme: " + (theme ? theme.replace(/_/g, " ") : "Not selected") + "\n" +
  "Plan: " + (plan || "Not selected") + "\n" +
  "Deployment: " + statusText + "\n\n" +
  "📌 *Current architecture*\n" +
  "• Main Maker + database: Bots.Business\n" +
  "• Customer install: BBAdmin.installBot()\n" +
  "• Customer source: GitHub branch customer-referral-template\n" +
  "• Customer import: Bot.importGit({ branch })\n\n" +
  "No external server or database is used. The Maker does not store the BotFather token in User Properties. The token message is deleted after receipt. Use /mybots to view installation requests."
);
