/*CMD
  command: /create_username_input
  help: Ask for the customer's BotFather bot username
  need_reply: false
CMD*/
if (!user || !chat || chat.chat_type !== "private") {
  Bot.sendMessage("⛔ Bot setup can only continue in the Maker Bot private chat.");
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
var lockUntil = Number(User.getProperty("kap_install_lock_until", 0)) || 0;
if (Date.now() < lockUntil || User.getProperty("kap_install_processing", false) === true) {
  Bot.sendMessage("⏳ A previous customer bot installation is still being processed. Check /mybots first.");
  return;
}
var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
var makerUsername = String(Bot.getProperty("bot_username", "") || "").replace(/^@/, "");
var type = String(User.getProperty("kap_create_pending_type", "") || "");
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");
var plan = String(User.getProperty("kap_create_pending_plan", "") || "");
var sourceBotId = Number(Bot.getProperty("kap_template_source_" + type + "_" + theme, 0));
if (!sourceBotId) sourceBotId = Number(Bot.getProperty("kap_template_source_" + type, 0));
if (!sourceBotId && type === "referral_earning_force_join") sourceBotId = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(makerUsername) ||
    type !== "referral_earning_force_join" ||
    !["green_premium", "blue_modern", "purple_royal"].includes(theme) ||
    !["Free", "Premium"].includes(plan) ||
    !sourceBotId || !isFinite(sourceBotId) || sourceBotId === Number(bot.id)) {
  Bot.sendMessage("⚙️ Your setup is incomplete or expired. Start again with /create. The owner can verify the template using /bb_setup.");
  return;
}
User.setProperty("kap_create_username_processing", false, "boolean");
User.setProperty("kap_create_waiting_for_username", true, "boolean");
User.setProperty("kap_install_waiting_for_token", false, "boolean");
Bot.sendMessage("📨 Send your bot username (example: @my_rewards_bot). Do not send the token yet.\n\nTo stop, send /create_cancel.");
