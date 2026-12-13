/*CMD
  command: /admin
  help: Open owner administration panel
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (!ownerId || String(user.telegramid) !== ownerId) {
  Bot.sendMessage("⛔ Access denied.");
  return;
}

var totalUsers = statistics && statistics.total !== undefined ? statistics.total : "N/A";
var totalBots = Number(Bot.getProperty("total_created_bots", 0)) || 0;
var bonus = Number(Bot.getProperty("daily_bonus_amount", 0)) || 0;
var refReward = Number(Bot.getProperty("referral_reward", 0)) || 0;

var adminKeyboard = [
  [{ title: "📊 Statistics", command: "/admin_stats" }],
  [{ title: "👥 User Management", command: "/admin_users" }],
  [{ title: "📂 Saved Setup Overview", command: "/admin_setups" }],
  [{ title: "⚙️ Settings Help", command: "/admin_settings" }],
  [{ title: "🏠 Main Menu", command: "/start" }]
];

Bot.sendInlineKeyboard(
  adminKeyboard,
  "🛡️ *KAP Bot Factory — Admin Panel*\n\n" +
  "👥 Total Users: " + totalUsers + "\n" +
  "🤖 Created Bots: " + totalBots + "\n" +
  "🎁 Daily Bonus: " + bonus + " points\n" +
  "👥 Referral Reward: " + refReward + " points\n\n" +
  "Use User Management to browse, inspect, ban or unban users. Saved Setup Overview reviews setup drafts."
);
