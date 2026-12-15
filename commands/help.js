/*CMD
  command: /help
  help: Help and usage instructions
  need_reply: false
CMD*/
if (Bot.getProperty("ban_" + String(user.telegramid), false) === true) {
  Bot.sendMessage("⛔ Your access to this bot is restricted.");
  return;
}
var requiredChannels = Bot.getProperty("force_channels", []);
if (Array.isArray(requiredChannels) && requiredChannels.length > 0 && !User.getProperty("kap_ref_joined")) {
  Bot.runCommand("/start");
  return;
}
Bot.sendMessage(
  "ℹ️ *How this bot works*\n\n" +
  "1. Join all required channels.\n" +
  "2. Share your personal referral link.\n" +
  "3. A referral is counted after the new user starts the bot and passes the required channel checks.\n" +
  "4. Claim the daily bonus once per India calendar day (IST).\n" +
  "5. Save your UPI ID with /addupi before requesting a withdrawal.\n" +
  "6. Withdrawal requests are reviewed manually by the bot administrator. Approval does not itself transfer money.\n\n" +
  "Commands: /balance, /refer, /referrals, /bonus, /addupi, /withdraw, /mywithdrawals, /menu.\n\n" +
  "Never share Telegram login codes, passwords, UPI PINs or OTPs."
);
