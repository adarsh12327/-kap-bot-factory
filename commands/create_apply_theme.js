/*CMD
  command: /create_apply_theme
  help: Apply selected customer bot theme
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
var theme = User.getProperty("kap_create_pending_theme", "");
if (botType !== "referral_earning_force_join") {
  Bot.sendMessage("⚠️ Please select a bot type first using /create.");
  return;
}
if (theme !== "green_premium" && theme !== "blue_modern" && theme !== "purple_royal") {
  Bot.sendMessage("⚠️ Please select and preview a theme first.");
  return;
}
User.setProperty("kap_create_selected_theme", theme, "string");
User.setProperty("kap_create_pending_plan", "", "string");
var keyboard = [
  [{ title: "🆓 Continue with Free Plan", command: "/create_plan_free" }],
  [{ title: "💎 Continue with Premium", command: "/create_plan_premium" }]
];
Bot.sendInlineKeyboard(
  keyboard,
  "✅ *Theme Applied*\n\n" +
  "Selected theme: *" + theme.replace(/_/g, " ") + "*\n\n" +
  "Now choose your plan to continue."
);
