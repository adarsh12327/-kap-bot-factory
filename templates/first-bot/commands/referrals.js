/*CMD
  command: /referrals
  help: View referral statistics and recent referral history
  need_reply: false
CMD*/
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
