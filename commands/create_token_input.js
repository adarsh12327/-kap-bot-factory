/*CMD
  command: /create_token_input
  help: Receive BotFather token and install the dedicated customer template through native BB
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
// Claim this Telegram message before calling the installer. A repeated callback for
// the same update must never create another customer bot.
User.setProperty("kap_install_last_message_id", installMessageKey, "string");
Api.deleteMessage({ chat_id: chat.chatid, message_id: tokenMessageId, on_error: "/token_delete_failed" });

if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(token)) {
  Bot.sendMessage("❌ That does not look like a valid BotFather token. Start again with /create. A delete request was sent; if the message remains visible, delete it manually.");
  return;
}

// Permanent idempotency claim per Telegram bot ID: retries with a new message
// ID must not install another BB copy of the same BotFather bot.
var telegramBotId = token.split(":")[0];
if (!/^\d{5,}$/.test(telegramBotId)) {
  Bot.sendMessage("❌ Invalid BotFather bot ID. No installation was started.");
  return;
}
var tokenClaimKey = "kap_install_token_" + telegramBotId;
var existingTokenClaim = Bot.getProperty(tokenClaimKey, "");
if (existingTokenClaim) {
  Bot.sendMessage("🛑 This BotFather bot already has an installation request in KAP Bot Factory. No second clone was requested. Check /mybots and the Bots.Business bot list before retrying.");
  return;
}

var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  Bot.sendMessage("⚙️ BB setup is incomplete. No token was saved. Contact the Maker owner and use /bb_setup.");
  return;
}

/*
 * IMPORTANT:
 * This installation intentionally clones the Main Maker. The new customer
 * bot imports the customer-referral-template branch on its first /start.
 * Keep this source ID aligned with the documented two-stage flow.
 */
var sourceBotId = Number(bot.id);
if (!sourceBotId || !isFinite(sourceBotId)) {
  User.setProperty("kap_install_lock_until", 0, "integer");
  Bot.sendMessage("⚙️ Main Maker bot ID is unavailable. No bot was installed.");
  return;
}

var username = String(User.getProperty("kap_create_pending_username", "") || "");
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");
var plan = String(User.getProperty("kap_create_pending_plan", "") || "");
if (!username || !theme || !plan || User.getProperty("kap_create_pending_type") !== "referral_earning_force_join") {
  Bot.sendMessage("⚠️ Your setup selection expired. A delete request was sent for the token message. If it remains visible, delete it manually. Start again with /create.");
  return;
}

var lockUntil = Number(User.getProperty("kap_install_lock_until", 0)) || 0;
if (Date.now() < lockUntil) {
  Bot.sendMessage("⏳ A bot installation request is already being processed. Please wait before trying again.");
  return;
}
User.setProperty("kap_install_lock_until", Date.now() + 90000, "integer");
User.setProperty("kap_customer_deploy_status", "installing", "string");

var requestId = "KAP" + Date.now().toString(36).toUpperCase();
// Claim before invoking BBAdmin so later retries cannot create extra copies.
Bot.setProperty(tokenClaimKey, requestId, "string");
var properties = {
  kap_customer_mode: true,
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

try {
  BBAdmin.installBot({
    bot_id: Number(sourceBotId),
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
  Bot.sendMessage("❌ Bots.Business did not accept the installation request. The token message deletion was requested. Check the Maker Bot error log and BB account setup before retrying.");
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
  "\n\nThe bot is being installed from the dedicated Referral Earning + Force Join template. Open https://t.me/" + username + " and send /start.\n\n" +
  "BB was asked to launch it automatically (run_now). This is not a launch guarantee: if it does not respond, open the installed bot in Bots.Business, start/launch it there, then send /start again.\n\n" +
  "Status: *installation requested*, not confirmed LIVE. The Maker did not save the token in its properties. If Telegram did not delete the token message, delete it manually."
);
