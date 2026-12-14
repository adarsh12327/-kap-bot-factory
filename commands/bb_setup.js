/*CMD
  command: /bb_setup
  help: Check native Bots.Business installation configuration
  need_reply: false
CMD*/
var uid = String(user.telegramid);
var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (uid !== ownerId) {
  Bot.sendMessage("⛔ Only the Maker owner can view BB installation setup.");
  return;
}
var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
Bot.sendMessage(
  "⚙️ *Bots.Business Setup*\n\n" +
  "Native installer: BBAdmin.installBot()\n" +
  "Customer template branch: customer-referral-template\n" +
  "Main Maker bot ID: " + bot.id + "\n" +
  "BB account email: " + (valid ? "Configured" : "Not configured") + "\n\n" +
  (valid
    ? "✅ The account email is configured. You can continue the customer bot wizard."
    : "Add a Bot Property to this Main Maker bot:\nName: kap_bb_owner_email\nType: String\nValue: the email used to sign in to this same Bots.Business account.\n\nDo not put your password or API key here. Do not send either to ChatGPT.") +
  "\n\nThe source Maker bot must be accessible to this BB account and must not be protected. Customer token intake is only used in the private chat and the token message is deleted after receipt."
);
