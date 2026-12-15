/*CMD
  command: /bb_setup
  help: Check native Bots.Business installation configuration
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
var sourceBotId = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
var validSource = !!sourceBotId && isFinite(sourceBotId) && sourceBotId !== Number(bot.id);

Bot.sendMessage(
  "⚙️ *Bots.Business Setup*\n\n" +
  "Maker owner ID: " + approvedOwnerId + "\n" +
  "Native installer: BBAdmin.installBot()\n" +
  "BB account email: " + (validEmail ? "✅ Configured" : "❌ Missing/invalid") + "\n" +
  "Main Maker username: " + (validUsername ? "✅ Configured" : "❌ Missing/invalid") + "\n" +
  "Customer template source ID: " + (validSource ? String(sourceBotId) : "❌ Not configured") + "\n\n" +
  ((!validEmail || !validUsername || !validSource)
    ? "⚙️ *Required Main Maker Bot Properties*\n" +
      (validEmail ? "" : "• kap_bb_owner_email (String): BB account sign-in email\n") +
      (validUsername ? "" : "• bot_username (String): Main Maker username without @\n") +
      (validSource ? "" : "• kap_customer_template_source_bot_id (String/Number): ID of a separate customer-template source bot\n") +
      "\n*Prepare the source bot:* Create a separate bot in the same Bots.Business account, import the customer-referral-template GitHub branch into it, verify /start and the menu, and make sure it is unprotected. Do not use Main Maker ID " + bot.id + " as the template source."
    : "✅ Setup values are present. Confirm that the configured source bot is unprotected and already contains the customer-referral-template commands.") +
  "\n\nCustomer bots will be cloned directly from this prepared source. Their /start will not need to import Git, so the Main Maker Git configuration is not required in customer clones. The BotFather token is passed only to BBAdmin.installBot(); it is not saved in Maker properties. Do not share tokens, passwords, or API keys."
);
