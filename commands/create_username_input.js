/*CMD
  command: /create_username_input
  help: Collect the customer's BotFather bot username
  need_reply: true
  answer: Send your bot username (example: @my_rewards_bot). Do not send the token yet.
CMD*/
if (!user || !chat || chat.chat_type !== "private") {
  Bot.sendMessage("⛔ Bot setup can only continue in the Maker Bot private chat.");
  return;
}
var usernameMessageId = String(request && request.message_id || "");
if (!usernameMessageId) {
  Bot.sendMessage("⚠️ I could not verify this message. Please send your bot username again.");
  return;
}
var lastUsernameMessageId = String(User.getProperty("kap_create_last_username_message_id", "") || "");
if (lastUsernameMessageId === usernameMessageId) {
  Bot.sendMessage("⏳ This username message was already processed. No second setup step was started.");
  return;
}
User.setProperty("kap_create_last_username_message_id", usernameMessageId, "string");
var activeInstallLock = Number(User.getProperty("kap_install_lock_until", 0)) || 0;
if (Date.now() < activeInstallLock) {
  Bot.sendMessage("⏳ A customer bot installation is already being processed. Please wait for its status before starting another.");
  return;
}
var accessUid = String(user.telegramid);
var accessOwner = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + accessUid, false) === true && accessUid !== accessOwner) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted.");
  return;
}
if (Bot.getProperty("creation_enabled", true) === false && accessUid !== accessOwner) {
  Bot.sendMessage("🛠️ New bot creation is temporarily paused. Please try again later.");
  return;
}
var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  Bot.sendMessage("⚙️ BB setup is incomplete. The Maker owner must first set the BB account email in Bot Properties. Use /bb_setup for instructions. No token was requested.");
  return;
}
var makerUsername = String(Bot.getProperty("bot_username", "") || "").replace(/^@/, "");
if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(makerUsername)) {
  Bot.sendMessage("⚙️ Main Maker username is not configured. The Maker owner must add the bot_username property in BB Bot Properties. Use /bb_setup.");
  return;
}
var raw = String(message || "").trim();
var username = raw.replace(/^@/, "");
if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username)) {
  Bot.sendMessage("❌ Invalid bot username. Send the @username created with BotFather, for example @my_rewards_bot.");
  return;
}
var type = String(User.getProperty("kap_create_pending_type", "") || "");
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");
var plan = String(User.getProperty("kap_create_pending_plan", "") || "");
if (type !== "referral_earning_force_join" || !theme || !plan) {
  Bot.sendMessage("⚠️ Your setup selection expired. Start again with /create.");
  return;
}
User.setProperty("kap_create_pending_username", username, "string");
Bot.runCommand("/create_token_input");
