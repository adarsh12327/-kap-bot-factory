/*CMD
  command: /create_token_input
  help: Receive BotFather token and install the selected customer template through native BB
  need_reply: true
  answer: Now send the BotFather token for this bot. The Maker will request deletion after receiving it. Never send your Telegram login code or password.
CMD*/
if (!user || !chat || chat.chat_type !== "private" || !request || !request.message_id) {
  Bot.sendMessage("⛔ Token setup is allowed only in a private Maker Bot chat. No token was processed.");
  return;
}
var token = String(message || "").trim();
var tokenMessageId = request.message_id;
var installMessageKey = String(tokenMessageId);
var lastInstallMessageKey = String(User.getProperty("kap_install_last_message_id", "") || "");
if (lastInstallMessageKey === installMessageKey) {
  Bot.sendMessage("⏳ This token message was already processed. No second installation was started.");
  return;
}
User.setProperty("kap_install_last_message_id", installMessageKey, "string");
Api.deleteMessage({ chat_id: chat.chatid, message_id: tokenMessageId, on_error: "/token_delete_failed" });
var accessUid = String(user.telegramid);
var accessOwner = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + accessUid, false) === true && accessUid !== accessOwner) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted. The token was not processed.");
  return;
}
if (Bot.getProperty("creation_enabled", true) === false && accessUid !== accessOwner) {
  Bot.sendMessage("🛠️ New bot creation is paused. The token was not processed.");
  return;
}
var lockUntil = Number(User.getProperty("kap_install_lock_until", 0)) || 0;
if (Date.now() < lockUntil) {
  Bot.sendMessage("⏳ A bot installation request is already being processed. No new clone was requested.");
  return;
}
User.setProperty("kap_install_lock_until", Date.now() + 90000, "integer");
if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(token)) {
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("❌ That does not look like a valid BotFather token. Start again with /create. If the token message remains visible, delete it manually.");
  return;
}
var telegramBotId = token.split(":")[0];
if (!/^\d{5,}$/.test(telegramBotId)) {
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("❌ Invalid BotFather bot ID. No installation was started.");
  return;
}
var tokenClaimKey = "kap_install_token_" + telegramBotId;
var existingClaim = String(Bot.getProperty(tokenClaimKey, "") || "");
if (existingClaim) {
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("🛑 This BotFather bot is already claimed by installation request " + existingClaim + ". No second install will be attempted. Check /mybots and Bots.Business.");
  return;
}
// Claim the Telegram bot ID before slower configuration checks.
// This narrows the race window when BB invokes this command more than once.
var earlyClaim = "PENDING:VALIDATING:" + installMessageKey;
Bot.setProperty(tokenClaimKey, earlyClaim, "string");
var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  Bot.setProperty(tokenClaimKey, "", "string");
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("⚙️ BB setup is incomplete. No token was saved. The Maker owner must run /bb_setup.");
  return;
}
var templateType = String(User.getProperty("kap_create_pending_type", "") || "");
var supportedTypes = {
  referral_earning_force_join: "Referral Earning + Force Join"
};
if (!supportedTypes[templateType]) {
  Bot.setProperty(tokenClaimKey, "", "string");
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("⚠️ Selected bot model is not registered. Start again with /create.");
  return;
}
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");
var themeSourceProperty = "kap_template_source_" + templateType + "_" + theme;
var sourceProperty = "kap_template_source_" + templateType;
var sourceBotId = Number(Bot.getProperty(themeSourceProperty, 0));
if (!sourceBotId) sourceBotId = Number(Bot.getProperty(sourceProperty, 0));
if (!sourceBotId && templateType === "referral_earning_force_join") {
  sourceBotId = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
}
if (!sourceBotId || !isFinite(sourceBotId) || sourceBotId === Number(bot.id)) {
  Bot.setProperty(tokenClaimKey, "", "string");
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("⚙️ The selected bot model is not configured. No clone was created. The Maker owner must set " + sourceProperty + " to the ID of its separate, preloaded, unprotected BB template source bot.");
  return;
}
var username = String(User.getProperty("kap_create_pending_username", "") || "");
var plan = String(User.getProperty("kap_create_pending_plan", "") || "");
if (!username || !theme || !plan) {
  Bot.setProperty(tokenClaimKey, "", "string");
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("⚠️ Your setup selection expired. Delete the token message manually if it remains visible, then start again with /create.");
  return;
}
var requestId = "KAP" + Date.now().toString(36).toUpperCase() + "_" + Math.random().toString(36).slice(2, 10).toUpperCase();
var properties = {
  admin_id: String(user.telegramid),
  bot_username: username,
  kap_template_type: templateType,
  kap_theme: theme,
  kap_plan: plan,
  // Numeric Telegram bot ID only; never store the BotFather token.
  kap_telegram_bot_id: telegramBotId,
  referral_reward: 1,
  daily_bonus: 1,
  min_withdrawal: 50,
  force_channels: [],
  kap_factory_username: String(Bot.getProperty("bot_username", "") || "").replace(/^@/, ""),
  kap_factory_request_id: requestId
};
// Upgrade the early claim with the final request ID before calling BB.
Bot.setProperty(tokenClaimKey, "PENDING:" + requestId, "string");
User.setProperty("kap_install_active_request", requestId, "string");
try {
  BBAdmin.installBot({
    bot_id: sourceBotId,
    email: email,
    token: token,
    bot_properties: properties,
    as_protected: false,
    run_now: true
  });
} catch (error) {
  // Fail closed: BB may have accepted the request before the exception was surfaced.
  // Do not clear the token claim or automatically retry.
  User.setProperty("kap_customer_deploy_status", "needs_manual_review", "string");
  Bot.sendMessage("⚠️ Installation result is uncertain. This token is locked to prevent duplicate clones. Check Bots.Business bot list and Error Log before an owner manually clears the claim. Do not submit this token again.");
  return;
}
var list = User.getProperty("kap_created_bots", []);
if (!Array.isArray(list)) list = [];
list.push({
  request_id: requestId,
  username: username,
  type: templateType,
  theme: theme,
  plan: plan,
  status: "install_requested",
  requested_at: new Date().toISOString()
});
if (list.length > 30) list = list.slice(list.length - 30);
User.setProperty("kap_created_bots", list, "json");
User.setProperty("created_bots_count", list.length, "integer");
var totalCreatedRequests = Number(Bot.getProperty("total_created_bots", 0)) || 0;
Bot.setProperty("total_created_bots", totalCreatedRequests + 1, "integer");
User.setProperty("kap_customer_deploy_status", "install_requested", "string");
User.setProperty("kap_launch_request_id", requestId, "string");
User.setProperty("kap_launch_telegram_bot_id", telegramBotId, "string");
User.setProperty("kap_launch_check_attempt", 0, "integer");
Bot.run({
  command: "/bb_launch_check",
  run_after: 12,
  label: "kap-launch-" + requestId,
  user_id: user.id,
  chat_id: chat.id
});
User.setProperty("kap_create_pending_username", "", "string");
User.setProperty("kap_create_pending_type", "", "string");
User.setProperty("kap_create_pending_theme", "", "string");
User.setProperty("kap_create_selected_theme", "", "string");
User.setProperty("kap_create_pending_plan", "", "string");
Bot.sendMessage(
  "📨 *Customer Bot Installation Requested*\n\n" +
  "Bot: @" + username + "\nModel: " + supportedTypes[templateType] +
  "\nTheme: " + theme.replace(/_/g, " ") +
  "\nPlan: " + plan + "\nRequest: " + requestId +
  "\n\nThe selected model's dedicated BB template source was used. Open https://t.me/" + username + " and send /start.\n\n" +
  "BB was asked to launch it automatically (run_now). This is not a launch guarantee. The bot will confirm to this Maker after its first successful /start.\n\n" +
  "Status: *installation requested*, not confirmed LIVE. The Maker did not save the BotFather token. If Telegram did not delete the token message, delete it manually."
);


Bot.sendMessage(
  "⏳ Bots.Business install request was submitted with automatic launch enabled (run_now). " +
  "The extra launch-check scenario is disabled because this BB runtime reports Command.setValue as unavailable. " +
  "Open the customer bot and send /start to verify whether it is running. Do not submit the token again."
);
