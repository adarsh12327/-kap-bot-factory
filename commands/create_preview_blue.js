/*CMD
  command: /create_preview_blue
  help: Preview Blue Modern theme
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


User.setProperty("kap_create_pending_theme", "blue_modern", "string");
var keyboard = [
  [{ title: "💠 MY BALANCE", command: "/create_preview_demo" }],
  [
    { title: "👥 REFER & EARN", command: "/create_preview_demo" },
    { title: "🎁 DAILY BONUS", command: "/create_preview_demo" }
  ],
  [{ title: "💸 WITHDRAW MONEY", command: "/create_preview_demo" }],
  [{ title: "🏦 ADD UPI ACCOUNT", command: "/create_preview_demo" }],
  [{ title: "✅ APPLY THEME", command: "/create_apply_theme" }]
];
Bot.sendInlineKeyboard(
  keyboard,
  "🔵 *BLUE MODERN THEME*\n\n" +
  "⚡ Your earning dashboard\nAvailable balance: ₹0.00\nTotal referrals: 0\n\n" +
  "Preview the button layout below. Tap *APPLY THEME* to use it."
);
