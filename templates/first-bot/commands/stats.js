/*CMD
  command: /stats
  help: View bot statistics
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var total = Libs.ResourcesLib.anotherChatRes("total_users", "global");
var reqs = Bot.getProperty("withdraw_requests", []);
var pending = 0;
if (Array.isArray(reqs)) for (var i = 0; i < reqs.length; i++) if (reqs[i].status === "pending") pending++;
Bot.sendMessage("📊 *Bot Statistics*\n\n👥 Tracked users: " + total.value() + "\n📤 Pending withdrawals: " + pending + "\n💵 Referral reward: ₹" + (Bot.getProperty("referral_reward", 1)) + "\n📉 Minimum withdrawal: ₹" + (Bot.getProperty("min_withdrawal", 50)));
