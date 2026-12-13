/*CMD
  command: /admin_stats
  help: View maker bot statistics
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
var setupRegistry = Bot.getProperty("kap_setup_registry", []);
var trackedSetups = Array.isArray(setupRegistry) ? setupRegistry.length : 0;
var userRegistry = Bot.getProperty("kap_user_registry", []);
var trackedUsers = Array.isArray(userRegistry) ? userRegistry.length : 0;
var bannedUsers = 0;
if (Array.isArray(userRegistry)) {
  for (var ui = 0; ui < userRegistry.length; ui++) {
    if (Bot.getProperty("kap_banned_" + String(userRegistry[ui].user_id), false) === true) bannedUsers++;
  }
}
var activeBonus = Number(Bot.getProperty("daily_bonus_amount", 0)) || 0;
var referralReward = Number(Bot.getProperty("referral_reward", 0)) || 0;

Bot.sendMessage(
  "📊 *Factory Statistics*\n\n" +
  "👥 Total Users: " + totalUsers + "\n" +
  "🤖 Created Bots: " + totalBots + "\n" +
  "🎁 Daily Bonus: " + activeBonus + " points\n" +
  "👥 Referral Reward Setting: " + referralReward + " points"
);
