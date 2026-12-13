/*CMD
  command: /create_preview_purple
  help: Preview Purple Royal theme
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


User.setProperty("kap_create_pending_theme", "purple_royal", "string");
var keyboard = [
  [
    { title: "👑 MY WALLET", command: "/create_preview_demo" },
    { title: "🤝 INVITE FRIENDS", command: "/create_preview_demo" }
  ],
  [{ title: "🎁 CLAIM BONUS", command: "/create_preview_demo" }],
  [{ title: "💎 REQUEST WITHDRAWAL", command: "/create_preview_demo" }],
  [{ title: "🏦 PAYMENT / UPI", command: "/create_preview_demo" }],
  [{ title: "✨ APPLY ROYAL THEME", command: "/create_apply_theme" }]
];
Bot.sendInlineKeyboard(
  keyboard,
  "🟣 *PURPLE ROYAL THEME*\n\n" +
  "👑 Welcome to Royal Rewards\nWallet balance: ₹0.00\nInvited friends: 0\n\n" +
  "Preview the button layout below. Tap *APPLY ROYAL THEME* to use it."
);
