/*CMD
  command: /help
  help: Help and usage instructions
  need_reply: false
CMD*/
var blocked = Bot.getProperty("ban_" + String(user.telegramid), false) === true;
if (blocked) { Bot.sendMessage("⛔ Your access to this bot is restricted."); return; }
var requiredChannels = Bot.getProperty("force_channels", []);
if (Array.isArray(requiredChannels) && requiredChannels.length > 0 && !User.getProperty("kap_ref_joined")) {
  Bot.runCommand("/start");
  return;
}
Bot.sendMessage(
  "ℹ️ *How this bot works*\n\n" +
  "1. Join all required channels.\n" +
  "2. Share your personal referral link.\n" +
  "3. A referral earns a reward only after the new user starts the bot and passes the channel checks.\n" +
  "4. Claim the daily bonus once each UTC calendar day.\n" +
  "5. Save your UPI ID with /addupi before requesting a withdrawal.\n" +
  "6. Withdrawals are reviewed manually by the bot administrator.\n\n" +
  "Available commands: /balance, /refer, /referrals, /bonus, /addupi, /withdraw, /mywithdrawals, /menu.\n\n" +
  "Never share Telegram login codes, passwords, bank PINs or OTPs."
);
