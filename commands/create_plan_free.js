/*CMD
  command: /create_plan_free
  help: Continue bot creation with Free plan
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


var botType = User.getProperty("kap_create_pending_type", "");
var theme = User.getProperty("kap_create_selected_theme", "");
if (botType !== "referral_earning_force_join" || !theme) {
  Bot.sendMessage("⚠️ Select a bot type and apply a theme first using /create.");
  return;
}

User.setProperty("kap_create_pending_plan", "Free", "string");
var keyboard = [
  [{ title: "📋 Review Complete Setup", command: "/create_setup_summary" }],
  [{ title: "❌ Cancel Setup", command: "/create_cancel" }]
];
Bot.sendInlineKeyboard(
  keyboard,
  "🆓 *Free Plan Selected*\n\n" +
  "Your bot type and theme have been saved.\n" +
  "Continue to review the complete setup summary."
);
