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


User.setProperty("kap_create_pending_theme", "", "string");
User.setProperty("kap_create_pending_type", "", "string");
User.setProperty("kap_create_pending_plan", "", "string");
User.setProperty("kap_create_selected_theme", "", "string");
User.setProperty("kap_current_setup_saved", false, "boolean");

var keyboard = [
  [{ title: "🤖 Referral Earning Bot", command: "/create_type_referral" }]
];

Bot.sendInlineKeyboard(
  keyboard,
  "🚀 *Create New Bot*\n\n" +
  "Choose which type of Telegram bot you want to create.\n\n" +
  "🤖 *Referral Earning Bot*\n" +
  "• Referral rewards\n" +
  "• Force-join channels\n" +
  "• User balance and withdrawals\n\n" +
  "More bot types may be added later."
);
