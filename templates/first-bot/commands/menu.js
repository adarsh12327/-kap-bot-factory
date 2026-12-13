/*CMD
  command: /menu
  help: Open main menu
  need_reply: false
CMD*/
if (User.getProperty("kap_banned")) {
  Bot.sendMessage("⛔ Your access to this bot is restricted.");
  return;
}
if (!User.getProperty("kap_ref_joined") && (Bot.getProperty("force_channels", []) || []).length > 0) {
  Bot.runCommand("/start");
  return;
}
var keyboard = [
  [{ title: "💰 My Balance", command: "/balance" }, { title: "👥 Refer & Earn", command: "/refer" }],
  [{ title: "📊 My Referrals", command: "/referrals" }, { title: "📤 Withdraw", command: "/withdraw" }],
  [{ title: "🧾 My Withdrawals", command: "/mywithdrawals" }, { title: "ℹ️ Help", command: "/help" }]
];
var adminId = String(Bot.getProperty("admin_id", "") || "");
if (adminId && String(user.telegramid) === adminId) {
  keyboard.push([{ title: "🛡 Admin Panel", command: "/admin" }]);
}
Bot.sendInlineKeyboard(keyboard, "🏠 *Main Menu*\nChoose an option below.");
