/*CMD
  command: *
  help: Handle the next plain-text reply in the customer bot creation wizard
  need_reply: false
CMD*/
if (!user || !chat || chat.chat_type !== "private") { return; }
var rawMessage = String(message || "").trim();
if (!rawMessage || rawMessage.charAt(0) === "/") { return; }
var messageId = String(request && request.message_id || "");
if (!messageId) {
  Bot.sendMessage("⚠️ I could not verify that message. Please send it again.");
  return;
}
if (User.getProperty("kap_create_waiting_for_username", false) === true) {
  var lastUsernameMessageId = String(User.getProperty("kap_create_last_username_message_id", "") || "");
  if (lastUsernameMessageId === messageId) { return; }
  if (User.getProperty("kap_create_username_processing", false) === true) { return; }
  User.setProperty("kap_create_username_processing", true, "boolean");
  User.setProperty("kap_create_waiting_for_username", false, "boolean");
  User.setProperty("kap_create_last_username_message_id", messageId, "string");
  var uidForUsername = String(user.telegramid);
  var ownerForUsername = String(Bot.getProperty("owner_id", "") || "");
  if ((Bot.getProperty("kap_banned_" + uidForUsername, false) === true && uidForUsername !== ownerForUsername) ||
      (Bot.getProperty("creation_enabled", true) === false && uidForUsername !== ownerForUsername)) {
    User.setProperty("kap_create_username_processing", false, "boolean");
    Bot.sendMessage("⛔ Your access cannot continue with bot creation right now.");
    return;
  }
  var username = rawMessage.replace(/^@/, "");
  var emailForUsername = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
  var makerForUsername = String(Bot.getProperty("bot_username", "") || "").replace(/^@/, "");
  var typeForUsername = String(User.getProperty("kap_create_pending_type", "") || "");
  var themeForUsername = String(User.getProperty("kap_create_selected_theme", "") || "");
  var planForUsername = String(User.getProperty("kap_create_pending_plan", "") || "");
  var lockForUsername = Number(User.getProperty("kap_install_lock_until", 0)) || 0;
  var sourceForUsername = Number(Bot.getProperty("kap_template_source_" + typeForUsername + "_" + themeForUsername, 0));
  if (!sourceForUsername) sourceForUsername = Number(Bot.getProperty("kap_template_source_" + typeForUsername, 0));
  if (!sourceForUsername && typeForUsername === "referral_earning_force_join") sourceForUsername = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
  if (Date.now() < lockForUsername ||
      !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForUsername) ||
      !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(makerForUsername) ||
      typeForUsername !== "referral_earning_force_join" ||
      !["green_premium", "blue_modern", "purple_royal"].includes(themeForUsername) ||
      !["Free", "Premium"].includes(planForUsername) ||
      !sourceForUsername || !isFinite(sourceForUsername) || sourceForUsername === Number(bot.id)) {
    User.setProperty("kap_create_username_processing", false, "boolean");
    User.setProperty("kap_create_waiting_for_username", true, "boolean");
    Bot.sendMessage("❌ Invalid username or setup is incomplete. Send a valid @username, or /create_cancel to stop.");
    return;
  }
  User.setProperty("kap_create_pending_username", username, "string");
  User.setProperty("kap_create_username_processing", false, "boolean");
  Bot.runCommand("/create_token_input");
  return;
}
if (User.getProperty("kap_install_waiting_for_token", false) !== true) { return; }
// SAFETY PAUSE: block all customer clone installs until atomic one-token/one-bot protection is deployed.
User.setProperty("kap_install_waiting_for_token", false, "boolean");
User.setProperty("kap_install_processing", false, "boolean");
Api.deleteMessage({ chat_id: chat.chatid, message_id: request.message_id, on_error: "/token_delete_failed" });
Bot.sendMessage("🛑 Bot installation is temporarily paused to prevent duplicate bots. No new customer bot was installed from this message. Please do not send the BotFather token again.");
return;
var lastMessageId = String(User.getProperty("kap_install_last_message_id", "") || "");
if (lastMessageId === messageId) { return; }
if (User.getProperty("kap_install_processing", false) === true) {
  Bot.sendMessage("⏳ Your installation request is already being processed. Please wait.");
  return;
}
// Claim this incoming message and close the waiting state before any install call.
User.setProperty("kap_install_processing", true, "boolean");
User.setProperty("kap_install_waiting_for_token", false, "boolean");
User.setProperty("kap_install_last_message_id", messageId, "string");
Api.deleteMessage({ chat_id: chat.chatid, message_id: request.message_id, on_error: "/token_delete_failed" });
var uid = String(user.telegramid);
var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + uid, false) === true && uid !== ownerId) {
  User.setProperty("kap_install_processing", false, "boolean");
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted. The token was not processed.");
  return;
}
if (Bot.getProperty("creation_enabled", true) === false && uid !== ownerId) {
  User.setProperty("kap_install_processing", false, "boolean");
  Bot.sendMessage("🛠️ New bot creation is paused. The token was not processed.");
  return;
}
var lockUntil = Number(User.getProperty("kap_install_lock_until", 0)) || 0;
if (Date.now() < lockUntil) {
  User.setProperty("kap_install_processing", false, "boolean");
  Bot.sendMessage("⏳ A previous installation is still being processed. No new clone was requested.");
  return;
}
var token = rawMessage;
if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(token)) {
  User.setProperty("kap_install_waiting_for_token", true, "boolean");
  User.setProperty("kap_install_processing", false, "boolean");
  Bot.sendMessage("❌ That does not look like a valid BotFather token. Send the correct token as your next message, or /create_cancel to stop. The message was deleted if Telegram allowed it.");
  return;
}
var telegramBotId = token.split(":")[0];
var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
var templateType = String(User.getProperty("kap_create_pending_type", "") || "");
var supportedTypes = { referral_earning_force_join: "Referral Earning + Force Join" };
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");
var username = String(User.getProperty("kap_create_pending_username", "") || "");
var plan = String(User.getProperty("kap_create_pending_plan", "") || "");
var sourceBotId = Number(Bot.getProperty("kap_template_source_" + templateType + "_" + theme, 0));
if (!sourceBotId) sourceBotId = Number(Bot.getProperty("kap_template_source_" + templateType, 0));
if (!sourceBotId && templateType === "referral_earning_force_join") sourceBotId = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
if (!/^\d{5,}$/.test(telegramBotId) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !supportedTypes[templateType] ||
    !["green_premium", "blue_modern", "purple_royal"].includes(theme) ||
    !["Free", "Premium"].includes(plan) ||
    !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username) ||
    !sourceBotId || !isFinite(sourceBotId) || sourceBotId === Number(bot.id)) {
  User.setProperty("kap_install_processing", false, "boolean");
  Bot.sendMessage("⚙️ Setup validation failed. No installation was started. Start again with /create and ask the owner to check /bb_setup.");
  return;
}
var tokenClaimKey = "kap_install_token_" + telegramBotId;
var existingClaim = String(Bot.getProperty(tokenClaimKey, "") || "");
if (existingClaim) {
  User.setProperty("kap_install_processing", false, "boolean");
  Bot.sendMessage("🛑 This BotFather bot is already claimed by installation request " + existingClaim + ". No second install will be attempted. Check /mybots and Bots.Business.");
  return;
}
var requestId = "KAP" + Date.now().toString(36).toUpperCase() + "_" + Math.random().toString(36).slice(2, 10).toUpperCase();
User.setProperty("kap_install_lock_until", Date.now() + 10 * 60 * 1000, "integer");
Bot.setProperty(tokenClaimKey, "PENDING:" + requestId, "string");
var properties = {
  admin_id: uid,
  bot_username: username,
  kap_template_type: templateType,
  kap_theme: theme,
  kap_plan: plan,
  kap_telegram_bot_id: telegramBotId,
  referral_reward: 1,
  daily_bonus: 1,
  min_withdrawal: 50,
  force_channels: [],
  kap_factory_username: String(Bot.getProperty("bot_username", "") || "").replace(/^@/, ""),
  kap_factory_request_id: requestId
};
User.setProperty("kap_install_active_request", requestId, "string");
try {
  // Exactly one native install call is made from this single wildcard text handler.
  BBAdmin.installBot({
    bot_id: sourceBotId,
    email: email,
    token: token,
    bot_properties: properties,
    as_protected: false,
    run_now: true
  });
} catch (error) {
  User.setProperty("kap_customer_deploy_status", "needs_manual_review", "string");
  User.setProperty("kap_install_processing", false, "boolean");
  Bot.sendMessage("⚠️ Installation result is uncertain. This token is locked to prevent duplicate clones. Check the Bots.Business bot list before any manual retry. Do not submit the token again.");
  return;
}
var list = User.getProperty("kap_created_bots", []);
if (!Array.isArray(list)) list = [];
list.push({ request_id: requestId, username: username, type: templateType, theme: theme, plan: plan, status: "install_requested", requested_at: new Date().toISOString() });
if (list.length > 30) list = list.slice(list.length - 30);
User.setProperty("kap_created_bots", list, "json");
User.setProperty("created_bots_count", list.length, "integer");
Bot.setProperty("total_created_bots", (Number(Bot.getProperty("total_created_bots", 0)) || 0) + 1, "integer");
User.setProperty("kap_customer_deploy_status", "install_requested", "string");
User.setProperty("kap_launch_request_id", requestId, "string");
User.setProperty("kap_launch_telegram_bot_id", telegramBotId, "string");
User.setProperty("kap_launch_check_attempt", 0, "integer");
Bot.run({ command: "/bb_launch_check", run_after: 5, label: "kap-launch-" + requestId, user_id: user.id, chat_id: chat.id });
User.setProperty("kap_create_pending_username", "", "string");
User.setProperty("kap_create_pending_type", "", "string");
User.setProperty("kap_create_pending_theme", "", "string");
User.setProperty("kap_create_selected_theme", "", "string");
User.setProperty("kap_create_pending_plan", "", "string");
User.setProperty("kap_install_processing", false, "boolean");
Bot.sendMessage("📨 *Customer Bot Installation Requested*\n\nBot: @" + username + "\nModel: " + supportedTypes[templateType] + "\nTheme: " + theme.replace(/_/g, " ") + "\nPlan: " + plan + "\nRequest: " + requestId + "\n\nBB received one installation call. Status: *installation requested*, not confirmed LIVE. The Maker did not save the BotFather token. If Telegram did not delete the token message, delete it manually.\n\nAutomatic launch verification is scheduled. Do not submit the token again.");
