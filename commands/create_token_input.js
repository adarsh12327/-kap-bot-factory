/*CMD
  command: /create_token_input
  help: Receive BotFather token and install the ready customer template through native BB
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

// Acquire the per-user cooldown before validation or any installer call.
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
var existingTokenClaim = Bot.getProperty(tokenClaimKey, "");
if (existingTokenClaim) {
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("🛑 This BotFather bot already has an installation request in KAP Bot Factory. No second clone was requested. Check /mybots and the Bots.Business bot list before retrying.");
  return;
}

var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("⚙️ BB setup is incomplete. No token was saved. The Maker owner must run /bb_setup.");
  return;
}

// Install directly from the preloaded, unprotected customer-template source bot.
// This avoids cloning the Maker and attempting a second Git import at customer /start.
var sourceBotId = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
if (!sourceBotId || !isFinite(sourceBotId) || sourceBotId === Number(bot.id)) {
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("⚙️ Customer template source is not configured. No clone was created. The Maker owner must set kap_customer_template_source_bot_id in Main Maker Bot Properties after importing the customer-referral-template branch into a separate, unprotected BB source bot.");
  return;
}

var username = String(User.getProperty("kap_create_pending_username", "") || "");
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");
var plan = String(User.getProperty("kap_create_pending_plan", "") || "");
if (!username || !theme || !plan || User.getProperty("kap_create_pending_type") !== "referral_earning_force_join") {
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("⚠️ Your setup selection expired. If the token message remains visible, delete it manually. Start again with /create.");
  return;
}

var requestId = "KAP" + Date.now().toString(36).toUpperCase();
var properties = {
  admin_id: String(user.telegramid),
  bot_username: username,
  kap_theme: theme,
  kap_plan: plan,
  referral_reward: 1,
  daily_bonus: 1,
  min_withdrawal: 50,
  force_channels: [],
  kap_factory_username: String(Bot.getProperty("bot_username", "") || "").replace(/^@/, ""),
  kap_factory_request_id: requestId
};

// Store the idempotency claim immediately before the single native installer call.
Bot.setProperty(tokenClaimKey, requestId, "string");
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
  Bot.setProperty(tokenClaimKey, "", "string");
  User.setProperty("kap_install_lock_until", 0, "integer");
  User.setProperty("kap_customer_deploy_status", "failed", "string");
  Bot.sendMessage("❌ Bots.Business rejected the installation request. No successful install was confirmed. Check the Main Maker Error Log and source-bot access before retrying.");
  return;
}

var list = User.getProperty("kap_created_bots", []);
if (!Array.isArray(list)) list = [];
list.push({
  request_id: requestId,
  username: username,
  theme: theme,
  plan: plan,
  status: "install_requested",
  requested_at: new Date().toISOString()
});
if (list.length > 30) list = list.slice(list.length - 30);
User.setProperty("kap_created_bots", list, "json");
User.setProperty("kap_customer_deploy_status", "install_requested", "string");
User.setProperty("kap_create_pending_username", "", "string");
User.setProperty("kap_create_pending_type", "", "string");
User.setProperty("kap_create_pending_theme", "", "string");
User.setProperty("kap_create_selected_theme", "", "string");
User.setProperty("kap_create_pending_plan", "", "string");

Bot.sendMessage(
  "📨 *Customer Bot Installation Requested*\n\n" +
  "Bot: @" + username + "\nTheme: " + theme.replace(/_/g, " ") +
  "\nPlan: " + plan + "\nRequest: " + requestId +
  "\n\nThe bot is being installed directly from the prepared Referral Earning + Force Join template. Open https://t.me/" + username + " and send /start.\n\n" +
  "BB was asked to launch it automatically (run_now). This is not a launch guarantee. The bot will confirm to this Maker after its first successful /start.\n\n" +
  "Status: *installation requested*, not confirmed LIVE. The Maker did not save the BotFather token. If Telegram did not delete the token message, delete it manually."
);
