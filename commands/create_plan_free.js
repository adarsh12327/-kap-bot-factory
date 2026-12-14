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
Bot.sendInlineKeyboard(
  [[{ title: "🔐 Check Token Setup Status", command: "/create_token_info" }], [{ title: "❌ Cancel", command: "/create_cancel" }]],
  "🆓 *Free Plan Selected*\n\n" +
  "Bot type: Referral Earning + Force Join\n" +
  "Theme: " + theme.replace(/_/g, " ") + "\n" +
  "Plan: Free\n\n" +
  "Token connection is not active yet. Do not send a BotFather token.\n" +
  "Use the status button to see what is still required."
);
