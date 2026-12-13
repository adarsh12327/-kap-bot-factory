/*CMD
  command: /create_setup_summary
  help: Review the prepared customer bot configuration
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
var plan = User.getProperty("kap_create_pending_plan", "");

if (botType !== "referral_earning_force_join" || !theme || (plan !== "Free" && plan !== "Premium")) {
  Bot.sendMessage("⚠️ Your setup is incomplete. Please start again with /create.");
  return;
}

var themeNames = {
  green_premium: "Green Premium",
  blue_modern: "Blue Modern",
  purple_royal: "Purple Royal"
};
var themeName = themeNames[theme];
if (!themeName) {
  Bot.sendMessage("⚠️ The selected theme is invalid. Please restart with /create.");
  return;
}

var keyboard = [
  [{ title: "💾 Save This Setup", command: "/create_save_setup" }],
  [{ title: "📂 My Saved Setups", command: "/mysetups" }],
  [{ title: "🔄 Create Another Bot Setup", command: "/create" }],
  [{ title: "❌ Cancel This Setup", command: "/create_cancel" }]
];

Bot.sendInlineKeyboard(
  keyboard,
  "✅ *Bot Setup Prepared*\n\n" +
  "📦 *Configuration Summary*\n" +
  "• Bot type: Referral Earning + Force Join\n" +
  "• Theme: " + themeName + "\n" +
  "• Plan: " + plan + "\n\n" +
  "🧩 *Included in the customer template*\n" +
  "• Multiple force-join channels\n" +
  "• Referral links and referral rewards\n" +
  "• User wallet and referral history\n" +
  "• Withdrawal requests and admin review\n" +
  "• Admin settings, statistics and broadcast\n\n" +
  "📌 *Preparation status:* Review complete. Save this configuration to your account using the button below.\n\n" +
  "⚠️ *Live bot creation is not connected yet.* This wizard does not accept BotFather tokens, create bots, or assign customer admins. No bot has been deployed. Your selected setup can be reviewed or restarted below."
);
