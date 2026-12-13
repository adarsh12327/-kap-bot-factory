/*CMD
  command: /setup_delete
  help: Confirm deletion of a saved setup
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


var index = Number(User.getProperty("kap_manage_setup_index", -1));
var saved = User.getProperty("kap_saved_setups", []);
if (!Array.isArray(saved) || index < 0 || index >= saved.length || !saved[index]) {
  Bot.sendMessage("⚠️ Saved setup not found. Open /mysetups again.");
  return;
}
User.setProperty("kap_delete_setup_index", index, "integer");
var keyboard = [
  [{ title: "🗑️ Yes, Delete Setup", command: "/setup_delete_confirm" }],
  [{ title: "↩️ Keep Setup", command: "/setup_delete_cancel" }]
];
Bot.sendInlineKeyboard(
  keyboard,
  "⚠️ *Delete Saved Setup?*\n\n" +
  "Setup ID: `" + saved[index].id + "`\n\n" +
  "This permanently removes this saved configuration from your account. This does not affect any live Telegram bot."
);
