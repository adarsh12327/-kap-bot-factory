/*CMD
  command: /create_token_input
  help: Receive BotFather token and install customer bot through native BB method
  need_reply: true
  answer: Now send the BotFather token for this bot. The Maker will delete this message after receiving it. Never send your Telegram login code or password.
CMD*/
if (!user || !chat || chat.chat_type !== "private" || !request || !request.message_id) {
  Bot.sendMessage("⛔ Token setup is allowed only in a private Maker Bot chat. No token was processed.");
  return;
}
var token = String(message || "").trim();
var tokenMessageId = request.message_id;
Api.deleteMessage({ chat_id: chat.chatid, message_id: tokenMessageId, on_error: "/token_delete_failed" });
if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(token)) {
  Bot.sendMessage("❌ That does not look like a valid BotFather token. Start again with /create. A delete request was sent. If the message remains visible, delete it manually.");
  return;
}
var email = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  Bot.sendMessage("⚙️ BB setup is incomplete. No token was saved. Contact the Maker owner and use /bb_setup.");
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
var requestId = "KAP" + Date.now().toString(36).toUpperCase();
var properties = {
  admin_id: String(user.telegramid),
  bot_username: username,
  kap_theme: theme,
  kap_plan: plan,
  kap_customer_mode: true,
  kap_template_import_started: false,
  kap_template_import_status: "pending",
  kap_customer_template_branch: "customer-referral-template",
  kap_factory_username: String(Bot.getProperty("bot_username", "") || "").replace(/^@/, ""),
  referral_reward: 1,
  daily_bonus: 1,
  min_withdrawal: 50,
  force_channels: [],
  kap_factory_request_id: requestId
};
try {
  BBAdmin.installBot({
    bot_id: bot.id,
    email: email,
    token: token,
    bot_properties: properties,
    as_protected: false,
    run_now: true
  });
} catch (error) {
  User.setProperty("kap_install_lock_until", 0, "integer");
  User.setProperty("kap_customer_deploy_status", "failed", "string");
  Bot.sendMessage("❌ Bots.Business did not accept the installation request. The token message was deleted. Check the Maker Bot error log and BB account setup before retrying.");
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
  "📨 *BB Installation Request Submitted*\n\n" +
  "Bot: @" + username + "\nTheme: " + theme.replace(/_/g, " ") +
  "\nPlan: " + plan + "\nRequest: " + requestId +
  "\n\nOpen your bot: https://t.me/" + username +
  "\nTap *Start* there. The cloned bot will automatically import the Referral Earning + Force Join template from GitHub branch customer-referral-template.\n\n" +
  "Status is *request submitted*, not LIVE. Use /mybots to see the request. The Maker requested deletion of the token message and did not save the token in User Properties. If the message remains visible, delete it manually. If the bot does not respond, start it in Bots.Business and send /start again."
);
