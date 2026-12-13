/*CMD
  command: /referrals
  help: View referral statistics
  need_reply: false
CMD*/
var blocked = Bot.getProperty("ban_" + String(user.telegramid), false) === true;
if (blocked) { Bot.sendMessage("⛔ Your access to this bot is restricted."); return; }
var requiredChannels = Bot.getProperty("force_channels", []);
if (Array.isArray(requiredChannels) && requiredChannels.length > 0 && !User.getProperty("kap_ref_joined")) {
  Bot.runCommand("/start");
  return;
}

var refs = Libs.ResourcesLib.userRes("referrals");
var bal = Libs.ResourcesLib.userRes("balance");
Bot.sendMessage("📊 *Referral Summary*\n\n✅ Successful referrals: " + refs.value() + "\n💰 Current wallet: ₹" + bal.value().toFixed(2));
