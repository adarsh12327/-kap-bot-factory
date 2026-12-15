/*CMD
  command: /refer
  help: Share your referral link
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


var botUsername = String(Bot.getProperty("bot_username", "") || "").replace("@", "").trim();
var referralCount = Number(Bot.getProperty("kap_referrals_" + user.telegramid, 0)) || 0;

if (!botUsername) {
  Bot.sendMessage(
    "👥 *Refer & Earn*\n\n" +
    "Referral tracking is ready, but the main bot username has not been configured yet.\n" +
    "Please check again later."
  );
  return;
}

var referralLink = "https://t.me/" + botUsername + "?start=ref_" + user.telegramid;
var referralReward = Number(Bot.getProperty("referral_reward", 0)) || 0;

Bot.sendMessage(
  "👥 *Refer & Earn*\n\n" +
  "🔗 Your referral link:\n" + referralLink + "\n\n" +
  "👤 Successful referrals: " + referralCount + "\n" +
  "⭐ Referral points earned: " + (Number(Bot.getProperty("kap_referral_points_earned_" + user.telegramid, 0)) || 0) + "\n" +
  (referralReward > 0
    ? "⭐ Reward per valid referral: " + referralReward + " points"
    : "ℹ️ Referral points are not enabled yet.")
);
