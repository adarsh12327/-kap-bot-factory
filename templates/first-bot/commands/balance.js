/*CMD
  command: /balance
  help: Check wallet balance
  need_reply: false
CMD*/
var blocked = Bot.getProperty("ban_" + String(user.telegramid), false) === true;
if (blocked) { Bot.sendMessage("⛔ Your access to this bot is restricted."); return; }
var requiredChannels = Bot.getProperty("force_channels", []);
if (Array.isArray(requiredChannels) && requiredChannels.length > 0 && !User.getProperty("kap_ref_joined")) {
  Bot.runCommand("/start");
  return;
}

var balance = Libs.ResourcesLib.userRes("balance");
var refs = Libs.ResourcesLib.userRes("referrals");
Bot.sendMessage("💰 *Wallet Balance:* ₹" + balance.value().toFixed(2) + "\n👥 *Successful Referrals:* " + refs.value());
