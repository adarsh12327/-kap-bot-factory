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

Bot.sendMessage("ℹ️ *How this bot works*\n\n1. Join all required channels.\n2. Share your personal referral link.\n3. A referral earns a reward only after the new user starts the bot and passes the channel checks.\n4. Check your balance before requesting a withdrawal.\n5. Withdrawals are reviewed manually by the bot administrator.\n\nNever share Telegram login codes, passwords, bank PINs or OTPs.");
