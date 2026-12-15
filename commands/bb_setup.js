/*CMD
  command: /bb_setup
  help: Check native Bots.Business template installation configuration
  need_reply: false
CMD*/
var uid = String(user.telegramid);
var approvedOwnerId = "8962668743";
var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (uid === approvedOwnerId && ownerId !== approvedOwnerId) {
  Bot.setProperty("owner_id", approvedOwnerId, "string");
  ownerId = approvedOwnerId;
}
if (uid !== ownerId || ownerId !== approvedOwnerId) {
  Bot.sendMessage("⛔ Only the configured Maker owner can view BB installation setup.");
  return;
}
var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
var validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
var makerUsername = String(Bot.getProperty("bot_username", "") || "").replace(/^@/, "");
var validUsername = /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(makerUsername);
var referralSource = Number(Bot.getProperty("kap_template_source_referral_earning_force_join", 0));
if (!referralSource) referralSource = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
var validReferralSource = !!referralSource && isFinite(referralSource) && referralSource !== Number(bot.id);
Bot.sendMessage(
  "⚙️ *Bots.Business Template Setup*\n\n" +
  "Maker owner ID: " + approvedOwnerId + "\n" +
  "BB account email: " + (validEmail ? "✅ Configured" : "❌ Missing/invalid") + "\n" +
  "Main Maker username: " + (validUsername ? "✅ Configured" : "❌ Missing/invalid") + "\n\n" +
  "*Registered template models*\n" +
  "• Referral Earning + Force Join: " + (validReferralSource ? "✅ Source configured (" + referralSource + ")" : "❌ Source missing") + "\n\n" +
  ((!validEmail || !validUsername || !validReferralSource)
    ? "*Required Main Maker Bot Properties*\n" +
      (validEmail ? "" : "• kap_bb_owner_email (String): BB account sign-in email\n") +
      (validUsername ? "" : "• bot_username (String): Main Maker username without @\n") +
      (validReferralSource ? "" : "• kap_template_source_referral_earning_force_join (String/Number): BB ID of the separate Referral Earning template source\n") +
      "\nPrepare each model source separately: import that model's Git branch into a dedicated, unprotected BB bot and test /start before registering its ID."
    : "✅ The first template source is configured. Confirm that it is unprotected and already contains the complete customer-referral-template commands.") +
  "\n\nNew models will use their own kap_template_source_<model_id> property. The Maker passes the selected model's source ID to BBAdmin.installBot(). Tokens are not stored in Maker properties. Do not share tokens, passwords, or API keys."
);