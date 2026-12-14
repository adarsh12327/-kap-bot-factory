/*CMD
  command: /create_cancel
  help: Cancel and clear the current bot setup
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/
var accessUserId = String(user.telegramid);
var accessOwnerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + accessUserId, false) === true && accessUserId !== accessOwnerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted. Contact support if you believe this is a mistake.");
  return;
}


User.setProperty("kap_create_pending_type", "", "string");
User.setProperty("kap_create_pending_theme", "", "string");
User.setProperty("kap_create_selected_theme", "", "string");
User.setProperty("kap_create_pending_plan", "", "string");

Bot.sendMessage(
  "🗑️ *Setup Cancelled*\n\n" +
  "Your current bot setup selection has been cleared.\n\n" +
  "You can start a fresh setup anytime using /create."
);

User.setProperty("kap_customer_bot_token", "", "string");
User.setProperty("kap_customer_bot_token_status", "", "string");
User.setProperty("kap_customer_bot_token_theme", "", "string");
User.setProperty("kap_customer_bot_token_plan", "", "string");
User.setProperty("kap_customer_bot_token_type", "", "string");
User.setProperty("kap_create_status", "", "string");
