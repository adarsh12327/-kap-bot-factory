/*CMD
  command: /setup
  help: Configure this customer bot for its owner
  need_reply: false
CMD*/

var uid = String(user.telegramid);
var configuredAdmin = String(Bot.getProperty("admin_id", "") || "");
if (configuredAdmin && configuredAdmin !== uid) {
  Bot.sendMessage("⛔ Only this bot's configured administrator can run setup.");
  return;
}
if (!configuredAdmin) {
  Bot.setProperty("admin_id", uid, "string");
}
var username = String(bot.name || "").replace(/^@/, "");
if (username) Bot.setProperty("bot_username", username, "string");
if (Bot.getProperty("referral_reward", null) === null) Bot.setProperty("referral_reward", 1, "float");
if (Bot.getProperty("min_withdrawal", null) === null) Bot.setProperty("min_withdrawal", 50, "float");
if (!Array.isArray(Bot.getProperty("force_channels", []))) Bot.setProperty("force_channels", [], "json");
Bot.sendMessage("✅ Customer bot setup saved.\n\nAdmin ID: " + uid + "\nReferral reward: ₹" + Bot.getProperty("referral_reward", 1) + "\nMinimum withdrawal: ₹" + Bot.getProperty("min_withdrawal", 50) + "\n\nNext: add this bot as an administrator in your force-join channels, then configure channels with /addchannel.");
