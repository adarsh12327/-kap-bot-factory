/*CMD
  command: /create_plan_premium
  help: Continue bot creation with Premium plan
  need_reply: false
CMD*/
var uid = String(user.telegramid);
var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + uid, false) === true && uid !== ownerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted.");
  return;
}
var bbEmail = String(Bot.getProperty("kap_bb_owner_email", "") || "").trim();
var makerUsername = String(Bot.getProperty("bot_username", "") || "").replace(/^@/, "");
var type = String(User.getProperty("kap_create_pending_type", "") || "");
var theme = String(User.getProperty("kap_create_selected_theme", "") || "");
var themeSourceBotId = Number(Bot.getProperty("kap_template_source_" + type + "_" + theme, 0));
var sourceBotId = themeSourceBotId || Number(Bot.getProperty("kap_template_source_" + type, 0));
if (!sourceBotId && type === "referral_earning_force_join") {
  sourceBotId = Number(Bot.getProperty("kap_customer_template_source_bot_id", 0));
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bbEmail) ||
    !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(makerUsername) ||
    !type || !sourceBotId || !isFinite(sourceBotId) || sourceBotId === Number(bot.id)) {
  Bot.sendMessage("⚙️ Selected template deployment is not configured. The Maker owner must configure its separate, preloaded BB source bot in /bb_setup.");
  return;
}
if (!theme) {
  Bot.sendMessage("⚠️ Select a bot type and apply a theme first using /create.");
  return;
}
var plan = String(User.getProperty("kap_plan", "Free") || "Free").toLowerCase();
if (plan !== "premium") {
  Bot.sendMessage("💎 Your account does not currently have an active Premium plan. Check /premium or continue with Free Plan.");
  return;
}
User.setProperty("kap_create_pending_plan", "Premium", "string");
Bot.runCommand("/create_username_input");