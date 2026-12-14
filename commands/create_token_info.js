/*CMD
  command: /create_token_info
  help: Receive a test BotFather token
  need_reply: true
  auto_retry_time:
  answer: ⚠️ TEST MODE ONLY — Send the BotFather token of your own TEST bot in this chat. Do not use a real/production bot token. The token will be saved to your private BB User Property and will not be displayed back.
  keyboard:
  aliases:
CMD*/

var plan = String(User.getProperty("kap_create_pending_plan", "") || "");
var botType = String(User.getProperty("kap_create_pending_type", "") || "");
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");

if (botType !== "referral_earning_force_join" || !theme || (plan !== "Free" && plan !== "Premium")) {
  Bot.sendMessage("⚠️ Complete bot type, theme and plan selection first with /create.");
  return;
}

// This is a temporary test-only intake. It does not validate the token with Telegram
// and does not create, import or start a customer bot.
var token = String(message || "").trim();

if (!/^\d{6,15}:[A-Za-z0-9_-]{20,}$/.test(token)) {
  Bot.sendMessage("❌ Token format looks invalid. Please run /create_token_info again and send the token of your TEST bot.");
  return;
}

// Store separately for each Maker Bot user. Never print, forward or log the token.
User.setProperty("kap_customer_bot_token", token, "string");
User.setProperty("kap_customer_bot_token_status", "received_test_only", "string");
User.setProperty("kap_customer_bot_token_theme", theme, "string");
User.setProperty("kap_customer_bot_token_plan", plan, "string");
User.setProperty("kap_customer_bot_token_type", botType, "string");
User.setProperty("kap_create_status", "token_received_test_only", "string");
User.setProperty("kap_create_last_updated", new Date().toISOString(), "string");

Bot.sendMessage(
  "✅ *Test Bot Token Received*\n\n" +
  "• Bot type: Referral Earning + Force Join\n" +
  "• Theme: " + theme.replace(/_/g, " ") + "\n" +
  "• Plan: " + plan + "\n" +
  "• Token status: Saved in your private BB User Property (test only)\n\n" +
  "⚠️ Telegram verification and automatic BB bot creation/import/start are not connected yet. Your bot is NOT live yet. Do not use a production token."
);
