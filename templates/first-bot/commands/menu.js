/*CMD
  command: /menu
  help: Open main menu
  need_reply: false
CMD*/
if (Bot.getProperty("ban_" + String(user.telegramid), false) === true) {
  Bot.sendMessage("⛔ Your access to this bot is restricted.");
  return;
}
var requiredChannels = Bot.getProperty("force_channels", []);
if (Array.isArray(requiredChannels) && requiredChannels.length > 0 && !User.getProperty("kap_ref_joined")) {
  Bot.runCommand("/start");
  return;
}
var keyboard = [
  [{ title: "💰 Balance", command: "/balance" }, { title: "👥 Refer & Earn", command: "/refer" }],
  [{ title: "🎁 Daily Bonus", command: "/bonus" }, { title: "📤 Withdraw", command: "/withdraw" }],
  [{ title: "💳 Add UPI", command: "/addupi" }, { title: "📊 My Referrals", command: "/referrals" }],
  [{ title: "🧾 My Withdrawals", command: "/mywithdrawals" }, { title: "ℹ️ Help", command: "/help" }]
];
var adminId = String(Bot.getProperty("admin_id", "") || "");
if (adminId && String(user.telegramid) === adminId) {
  keyboard.push([{ title: "🛡 Admin Panel", command: "/admin" }]);
}
Bot.sendInlineKeyboard(keyboard, "🏠 *Main Menu*\nChoose an option below.");
