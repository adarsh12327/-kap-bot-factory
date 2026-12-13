/*CMD
  command: /create
  help: Start the customer bot creation wizard
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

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
