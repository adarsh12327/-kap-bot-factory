/*CMD
  command: /bonus
  help: Claim your daily bonus
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/
var accessUserId = String(user.telegramid);
var accessOwnerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + accessUserId, false) === true && accessUserId !== accessOwnerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted. Contact support if you believe this is a mistake.");
  return;
}


var reward = Number(Bot.getProperty("daily_bonus_amount", 0)) || 0;
if (reward <= 0) {
  Bot.sendMessage("🎁 *Daily Bonus*\n\nDaily bonus is currently disabled. Please check again later.");
  return;
}

// Use India calendar date (UTC + 05:30) for the daily claim reset.
var indiaDate = new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
var lastClaim = User.getProperty("kap_last_bonus_date");

if (lastClaim === indiaDate) {
  Bot.sendMessage("⏳ You have already claimed today's bonus. Please come back tomorrow.");
  return;
}

var currentPoints = Number(User.getProperty("kap_points", 0)) || 0;
User.setProperty("kap_points", currentPoints + reward, "float");
User.setProperty("kap_last_bonus_date", indiaDate, "string");

Bot.sendMessage(
  "🎉 *Daily Bonus Claimed!*\n\n" +
  "⭐ Added Points: " + reward + "\n" +
  "💰 Total Points: " + (currentPoints + reward)
);
