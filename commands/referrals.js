/*CMD
  command: /referrals
  help: View referral statistics and recent referral history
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
var refs = Libs.ResourcesLib.userRes("referrals");
var bal = Libs.ResourcesLib.userRes("balance");
var history = Bot.getProperty("ref_history_" + String(user.telegramid), []);
if (!Array.isArray(history)) history = [];
var lines = [];
var start = Math.max(0, history.length - 10);
for (var i = history.length - 1; i >= start; i--) {
  var item = history[i];
  lines.push("• " + (item.name || "Telegram user") + " (ID: " + item.user_id + ") — ₹" + item.reward);
}
Bot.sendMessage(
  "📊 *Referral Summary*\n\n✅ Successful referrals: " + refs.value() +
  "\n💰 Current wallet: ₹" + bal.value().toFixed(2) +
  "\n\n🕘 *Recent Referral History*\n" + (lines.length ? lines.join("\n") : "No rewarded referrals yet.")
);
