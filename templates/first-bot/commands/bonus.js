/*CMD
  command: /bonus
  help: Claim your daily bonus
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
var today = new Date().toISOString().slice(0, 10);
var lastClaim = String(User.getProperty("kap_last_bonus_date", "") || "");
if (lastClaim === today) {
  Bot.sendMessage("⏳ You have already claimed today's bonus. Come back tomorrow.");
  return;
}
var reward = Number(Bot.getProperty("daily_bonus", 1));
if (!Number.isFinite(reward) || reward <= 0 || reward > 10000) reward = 1;
Libs.ResourcesLib.userRes("balance").add(reward);
User.setProperty("kap_last_bonus_date", today, "string");
Bot.sendMessage("🎁 *Daily Bonus Claimed!*\n\n₹" + reward + " has been added to your wallet.\nCome back tomorrow for the next bonus.");
