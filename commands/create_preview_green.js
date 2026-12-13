/*CMD
  command: /create_preview_green
  help: Preview Green Premium theme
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


User.setProperty("kap_create_pending_theme", "green_premium", "string");
var keyboard = [
  [
    { title: "💰 Balance", command: "/create_preview_demo" },
    { title: "👥 Refer & Earn", command: "/create_preview_demo" }
  ],
  [
    { title: "🎁 Bonus", command: "/create_preview_demo" },
    { title: "💸 Withdraw", command: "/create_preview_demo" }
  ],
  [{ title: "🏦 Add UPI", command: "/create_preview_demo" }],
  [{ title: "✅ Apply Theme", command: "/create_apply_theme" }]
];
Bot.sendInlineKeyboard(
  keyboard,
  "🟢 *GREEN PREMIUM THEME*\n\n" +
  "✨ Welcome to your earning bot!\n" +
  "💰 Balance: ₹0.00\n👥 Referrals: 0\n\n" +
  "Preview the button layout below. Tap *Apply Theme* to use it."
);
