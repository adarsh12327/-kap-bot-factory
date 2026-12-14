/*CMD
  command: /create_cancel
  help: Cancel and clear the current bot setup
  need_reply: false
CMD*/
var uid = String(user.telegramid);
var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + uid, false) === true && uid !== ownerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted.");
  return;
}
User.setProperty("kap_create_pending_type", "", "string");
User.setProperty("kap_create_pending_theme", "", "string");
User.setProperty("kap_create_selected_theme", "", "string");
User.setProperty("kap_create_pending_plan", "", "string");
User.setProperty("kap_create_pending_username", "", "string");
User.setProperty("kap_customer_bot_token", "", "string");
User.setProperty("kap_customer_bot_token_status", "", "string");
User.setProperty("kap_customer_bot_token_theme", "", "string");
User.setProperty("kap_customer_bot_token_plan", "", "string");
User.setProperty("kap_customer_bot_token_type", "", "string");
User.setProperty("kap_create_status", "", "string");
Bot.sendMessage("🗑️ *Setup Cancelled*\n\nYour current bot setup selection has been cleared. You can start again using /create.");
