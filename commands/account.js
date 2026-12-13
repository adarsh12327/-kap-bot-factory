/*CMD
  command: /account
  help: View your KAP Bot Factory account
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


var plan = User.getProperty("kap_plan", "Free");
var botCount = Number(User.getProperty("created_bots_count", 0)) || 0;
var referralCount = Number(Bot.getProperty("kap_referrals_" + user.telegramid, 0)) || 0;
var points = Number(User.getProperty("kap_points", 0)) || 0;

Bot.sendMessage(
  "📊 *My Account*\n\n" +
  "🆔 User ID: `" + user.telegramid + "`\n" +
  "👤 Name: " + (user.first_name || "User") + "\n" +
  "💎 Plan: " + plan + "\n" +
  "🤖 Created Bots: " + botCount + "\n" +
  "👥 Referrals: " + referralCount + "\n" +
  "⭐ Bonus Points: " + points
);
