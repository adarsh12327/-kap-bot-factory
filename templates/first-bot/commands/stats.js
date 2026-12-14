/*CMD
  command: /stats
  help: View bot statistics
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var total = Number(Bot.getProperty("total_users", 0)) || 0;
var reqs = Bot.getProperty("withdraw_requests", []);
var pending = 0;
if (Array.isArray(reqs)) {
  for (var i = 0; i < reqs.length; i++) {
    if (reqs[i].status === "pending") pending++;
  }
}
Bot.sendMessage("📊 *Bot Statistics*\n\n👥 Tracked users: " + total +
  "\n📤 Pending withdrawals: " + pending +
  "\n💵 Referral reward: ₹" + (Number(Bot.getProperty("referral_reward", 1)) || 1) +
  "\n🎁 Daily bonus: ₹" + (Number(Bot.getProperty("daily_bonus", 1)) || 1) +
  "\n📉 Minimum withdrawal: ₹" + (Number(Bot.getProperty("min_withdrawal", 50)) || 50));
