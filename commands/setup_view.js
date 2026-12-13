/*CMD
  command: /setup_view
  help: Open a saved setup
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


var index = Number(String(params || "").trim());
var saved = User.getProperty("kap_saved_setups", []);
if (!Array.isArray(saved) || !/^\d+$/.test(String(params || "").trim()) || index < 0 || index >= saved.length || !saved[index]) {
  Bot.sendMessage("⚠️ Saved setup not found. Open /mysetups and select a valid setup.");
  return;
}

var item = saved[index];
User.setProperty("kap_manage_setup_index", index, "integer");
var keyboard = [
  [{ title: "🟢 Change to Green Premium", command: "/setup_theme_green" }],
  [{ title: "🔵 Change to Blue Modern", command: "/setup_theme_blue" }],
  [{ title: "🟣 Change to Purple Royal", command: "/setup_theme_purple" }],
  [{ title: "🆓 Set Free Plan", command: "/setup_plan_free" }],
  [{ title: "💎 Set Premium Plan", command: "/setup_plan_premium" }],
  [{ title: "🗑️ Delete This Setup", command: "/setup_delete" }],
  [{ title: "⬅️ Back to Saved Setups", command: "/mysetups" }]
];

Bot.sendInlineKeyboard(
  keyboard,
  "⚙️ *Manage Saved Setup*\n\n" +
  "ID: `" + item.id + "`\n" +
  "Bot Type: Referral Earning + Force Join\n" +
  "Theme: " + (item.theme_name || item.theme) + "\n" +
  "Plan: " + item.plan + "\n" +
  "Status: " + (item.status || "Prepared") + "\n\n" +
  "Choose a new theme or delete this saved configuration. Editing changes only this draft; it does not create or deploy a bot."
);
