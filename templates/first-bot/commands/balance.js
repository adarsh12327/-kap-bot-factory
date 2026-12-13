/*CMD
  command: /balance
  help: Check wallet balance
  need_reply: false
CMD*/
var balance = Libs.ResourcesLib.userRes("balance");
var refs = Libs.ResourcesLib.userRes("referrals");
Bot.sendMessage("💰 *Wallet Balance:* ₹" + balance.value().toFixed(2) + "\n👥 *Successful Referrals:* " + refs.value());
