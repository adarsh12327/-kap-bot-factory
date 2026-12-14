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
var theme = String(Bot.getProperty("kap_theme", "green_premium") || "green_premium");
var labels = {
  green_premium: ["💰 Balance", "👥 Refer & Earn", "🎁 Daily Bonus", "📤 Withdraw", "💳 Add UPI", "📊 My Referrals"],
  blue_modern: ["💠 MY BALANCE", "👥 REFER & EARN", "🎁 DAILY BONUS", "💸 WITHDRAW MONEY", "🏦 ADD UPI", "📈 REFERRAL STATS"],
  purple_royal: ["👑 MY WALLET", "🤝 INVITE FRIENDS", "✨ CLAIM BONUS", "💎 REQUEST WITHDRAWAL", "🏦 PAYMENT / UPI", "📜 MY REFERRALS"]
};
if (!labels[theme]) theme = "green_premium";
var t = labels[theme];
var keyboard = [
  [{ title: t[0], command: "/balance" }, { title: t[1], command: "/refer" }],
  [{ title: t[2], command: "/bonus" }, { title: t[3], command: "/withdraw" }],
  [{ title: t[4], command: "/addupi" }, { title: t[5], command: "/referrals" }],
  [{ title: "🧾 My Withdrawals", command: "/mywithdrawals" }, { title: "ℹ️ Help", command: "/help" }]
];
var adminId = String(Bot.getProperty("admin_id", "") || "");
if (adminId && String(user.telegramid) === adminId) {
  keyboard.push([{ title: "🛡 Admin Panel", command: "/admin" }]);
}
Bot.sendInlineKeyboard(keyboard, "🏠 *Main Menu*\nTheme: *" + theme.replace(/_/g, " ") + "*\nChoose an option below.");
