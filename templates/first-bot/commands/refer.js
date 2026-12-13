/*CMD
  command: /refer
  help: Get your referral link
  need_reply: false
CMD*/
var botUsername = String(Bot.getProperty("bot_username", "") || "").replace("@", "");
if (!botUsername) {
  Bot.sendMessage("⚠️ Bot username is not configured by the administrator yet.");
  return;
}
var link = "https://t.me/" + botUsername + "?start=ref_" + user.telegramid;
var reward = Number(Bot.getProperty("referral_reward", 1)) || 0;
Bot.sendMessage("👥 *Refer & Earn*\n\nShare your personal link:\n" + link + "\n\n💵 Reward per verified referral: ₹" + reward + "\n\nA referral is counted only after the new user joins all required channels.");
