/*CMD
  command: /create_plan_premium
  help: Check Premium plan eligibility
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

var plan = String(User.getProperty("kap_plan", "Free") || "Free").toLowerCase();
if (plan !== "premium") {
  Bot.sendMessage(
    "💎 *Premium Plan*\n\n" +
    "Your account does not currently have an active Premium plan.\n" +
    "Please check /premium for plan information.\n" +
    "You can continue with the Free Plan from /create."
  );
  return;
}

User.setProperty("kap_create_pending_plan", "Premium", "string");
Bot.sendInlineKeyboard(
  [[{ title: "🔐 Continue to Token Connection", command: "/create_token_info" }], [{ title: "❌ Cancel", command: "/create_cancel" }]],
  "💎 *Premium Plan Verified*\n\n" +
  "Bot type: Referral Earning + Force Join\n" +
  "Theme: " + theme.replace(/_/g, " ") + "\n" +
  "Plan: Premium\n\n" +
  "Next step: connect and verify your BotFather bot token.\n" +
  "Use /create_token_info for the current secure connection instructions."
);
