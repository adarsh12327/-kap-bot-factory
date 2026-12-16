/*CMD
  command: /create_token_input
  help: Ask for the customer's BotFather token
  need_reply: false
CMD*/
if (!user || !chat || chat.chat_type !== "private") {
  Bot.sendMessage("⛔ Token setup is allowed only in a private Maker Bot chat.");
  return;
}
var uid = String(user.telegramid);
var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + uid, false) === true && uid !== ownerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted.");
  return;
}
if (Bot.getProperty("creation_enabled", true) === false && uid !== ownerId) {
  Bot.sendMessage("🛠️ New bot creation is paused. Please try again later.");
  return;
}

// Global installation safety pause: do not ask customers for BotFather tokens until atomic idempotency is deployed.
Bot.sendMessage("🛑 Customer bot installation is temporarily paused while duplicate-install protection is being completed. Do not send your BotFather token. Your selected username, theme and plan are safe.");
return;
var lockUntil = Number(User.getProperty("kap_install_lock_until", 0)) || 0;
if (Date.now() < lockUntil) {
  Bot.sendMessage("⏳ A previous installation is still being processed. Check /mybots before starting another.");
  return;
}
var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
var makerUsername = String(Bot.getProperty("bot_username", "") || "").replace(/^@/, "");
var type = String(User.getProperty("kap_create_pending_type", "") || "");
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");
var plan = String(User.getProperty("kap_create_pending_plan", "") || "");
var username = String(User.getProperty("kap_create_pending_username", "") || "");
var supportedType = type === "referral_earning_force_join";
var sourceBotId = Number(Bot.getProperty("kap_template_source_" + type + "_" + theme, 0));
if (!sourceBotId) sourceBotId = Number(Bot.getProperty("kap_template_source_" + type, 0));
if (!sourceBotId && supportedType) sourceBotId = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(makerUsername) ||
    !supportedType || !["green_premium", "blue_modern", "purple_royal"].includes(theme) ||
    !["Free", "Premium"].includes(plan) ||
    !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username) ||
    !sourceBotId || !isFinite(sourceBotId) || sourceBotId === Number(bot.id)) {
  Bot.sendMessage("⚙️ Your setup is incomplete or expired. Start again with /create. The owner can verify the template using /bb_setup.");
  return;
}
User.setProperty("kap_install_waiting_for_token", true, "boolean");
User.setProperty("kap_install_processing", false, "boolean");
Bot.sendMessage("🔐 Now send the BotFather token for @" + username + " as your next message. The Maker will try to delete it immediately. Never send your Telegram login code or password.\n\nIf you need to stop, send /create_cancel.");
