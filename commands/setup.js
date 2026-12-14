/*CMD
  command: /setup
  help: Initialize customer bot defaults for its configured owner
  need_reply: false
CMD*/
var uid = String(user.telegramid);
var configuredAdmin = String(Bot.getProperty("admin_id", "") || "");
if (!configuredAdmin) {
  Bot.sendMessage("⚠️ Owner ID is not configured. Start this bot through KAP Bot Factory again or contact its administrator.");
  return;
}
if (configuredAdmin !== uid) {
  Bot.sendMessage("⛔ Only the configured bot owner can run setup.");
  return;
}
if (Bot.getProperty("referral_reward", null) === null) Bot.setProperty("referral_reward", 1, "float");
if (Bot.getProperty("daily_bonus", null) === null) Bot.setProperty("daily_bonus", 1, "float");
if (Bot.getProperty("min_withdrawal", null) === null) Bot.setProperty("min_withdrawal", 50, "float");
if (!Array.isArray(Bot.getProperty("force_channels", []))) Bot.setProperty("force_channels", [], "json");
if (!Bot.getProperty("kap_theme", "")) Bot.setProperty("kap_theme", "green_premium", "string");
Bot.sendMessage("✅ Customer bot setup checked.\n\nAdmin ID: " + uid +
  "\nReferral reward: ₹" + Bot.getProperty("referral_reward", 1) +
  "\nDaily bonus: ₹" + Bot.getProperty("daily_bonus", 1) +
  "\nMinimum withdrawal: ₹" + Bot.getProperty("min_withdrawal", 50) +
  "\nTheme: " + Bot.getProperty("kap_theme", "green_premium") +
  "\n\nNext: add this bot as an administrator in your force-join channels, then configure channels with /addchannel.");
