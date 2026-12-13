/*CMD
  command: /referrals
  help: View referral statistics
  need_reply: false
CMD*/
var refs = Libs.ResourcesLib.userRes("referrals");
var bal = Libs.ResourcesLib.userRes("balance");
Bot.sendMessage("📊 *Referral Summary*\n\n✅ Successful referrals: " + refs.value() + "\n💰 Current wallet: ₹" + bal.value().toFixed(2));
