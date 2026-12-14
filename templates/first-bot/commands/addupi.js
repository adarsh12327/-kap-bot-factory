/*CMD
  command: /addupi
  help: Save or update your UPI ID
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
var upi = String(params || "").trim().toLowerCase();
if (!upi) {
  var saved = String(User.getProperty("kap_upi_id", "") || "");
  Bot.sendMessage("💳 *Add / Update UPI ID*\n\n" +
    (saved ? "Current saved UPI ID: " + saved + "\n\n" : "No UPI ID saved yet.\n\n") +
    "Send: /addupi yourname@bank\n\nNever share your UPI PIN or OTP.");
  return;
}
if (upi.length > 100 || !/^[a-z0-9._-]{2,64}@[a-z0-9.-]{2,32}$/.test(upi)) {
  Bot.sendMessage("❌ UPI ID format looks invalid. Example: name@bank");
  return;
}
User.setProperty("kap_upi_id", upi, "string");
Bot.sendMessage("✅ UPI ID saved. You can now use /withdraw AMOUNT.\nNever share your UPI PIN or OTP.");
