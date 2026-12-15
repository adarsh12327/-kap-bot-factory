/*CMD
  command: /create
  help: Start the customer bot creation wizard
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
if (Bot.getProperty("creation_enabled", true) === false && accessUserId !== accessOwnerId) {
  Bot.sendMessage("🛠️ New bot creation is temporarily paused. Please try again later.");
  return;
}
User.setProperty("kap_create_pending_theme", "", "string");
User.setProperty("kap_create_pending_type", "", "string");
User.setProperty("kap_create_pending_plan", "", "string");
User.setProperty("kap_create_selected_theme", "", "string");
var keyboard = [
  [{ title: "🤖 Referral Earning + Force Join", command: "/create_type_referral" }]
];
Bot.sendInlineKeyboard(
  keyboard,
  "🚀 *Create New Bot*\\n\\n" +
  "Choose the customer bot template.\\n\\n" +
  "🤖 *Referral Earning + Force Join*\\n" +
  "• Referral rewards and tracking\\n" +
  "• Force-join channels\\n" +
  "• User wallet and withdrawals"
);
