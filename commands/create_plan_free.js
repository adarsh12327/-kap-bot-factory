/*CMD
  command: /create_plan_free
  help: Continue bot creation with Free plan
  need_reply: false
CMD*/
var uid = String(user.telegramid);
var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + uid, false) === true && uid !== ownerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted.");
  return;
}
var type = User.getProperty("kap_create_pending_type", "");
var theme = User.getProperty("kap_create_selected_theme", "");
if (type !== "referral_earning_force_join" || !theme) {
  Bot.sendMessage("⚠️ Select a bot type and apply a theme first using /create.");
  return;
}
User.setProperty("kap_create_pending_plan", "Free", "string");
Bot.runCommand("/create_username_input");
