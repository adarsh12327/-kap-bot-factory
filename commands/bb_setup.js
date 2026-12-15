/*CMD
  command: /bb_setup
  help: Check native Bots.Business installation configuration
  need_reply: false
CMD*/
var uid = String(user.telegramid);
var approvedOwnerId = "8962668743";
var ownerId = String(Bot.getProperty("owner_id", "") || "");

// One-time owner bootstrap: only the explicitly approved Telegram account can set this property.
if (uid === approvedOwnerId && ownerId !== approvedOwnerId) {
  Bot.setProperty("owner_id", approvedOwnerId, "string");
  ownerId = approvedOwnerId;
}
if (uid !== ownerId || ownerId !== approvedOwnerId) {
  Bot.sendMessage("⛔ Only the configured Maker owner can view BB installation setup.");
  return;
}

var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
// Correct whitespace and dot handling in the email validator.
var validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
var makerUsername = String(Bot.getProperty("bot_username", "") || "").replace(/^@/, "");
var validUsername = /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(makerUsername);

Bot.sendMessage(
  "⚙️ *Bots.Business Setup*\n\n" +
  "✅ Maker owner ID configured: " + approvedOwnerId + "\n" +
  "Native installer: BBAdmin.installBot()\n" +
  "Customer template branch: customer-referral-template\n" +
  "Main Maker bot ID: " + bot.id + "\n" +
  "BB account email: " + (validEmail ? "Configured" : "Not configured") + "\n" +
  "Main Maker username: " + (validUsername ? "Configured" : "Not configured") + "\n\n" +
  ((!validEmail || !validUsername)
    ? "In Main Maker Bot Properties, configure these values:\n" +
      (validEmail ? "" : "• kap_bb_owner_email (String): email used to sign in to this same Bots.Business account.\n") +
      (validUsername ? "" : "• bot_username (String): Main Maker Telegram username without @.\n") +
      "\nDo not add your password or send private credentials to anyone."
    : "✅ Required BB account and Main Maker username settings are configured.") +
  "\n\nThe source Maker bot must be accessible to this BB account and must not be protected. The token is passed to the native BBAdmin installer, not through BJS HTTP."
);
