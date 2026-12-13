/*CMD
  command: /admin_ban
  help: Request confirmation to restrict a user
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (!ownerId || String(user.telegramid) !== ownerId) {
  Bot.sendMessage("⛔ Access denied.");
  return;
}
var targetId = String(params || "").trim();
if (!/^\d{5,20}$/.test(targetId) || targetId === ownerId) {
  Bot.sendMessage("⚠️ Invalid target. The owner account cannot be restricted.");
  return;
}
var registry = Bot.getProperty("kap_user_registry", []);
var exists = false;
if (Array.isArray(registry)) {
  for (var i = 0; i < registry.length; i++) {
    if (String(registry[i].user_id) === targetId) { exists = true; break; }
  }
}
if (!exists) {
  Bot.sendMessage("⚠️ User is not in the tracked directory.");
  return;
}
User.setProperty("kap_admin_target_id", targetId, "string");
var keyboard = [
  [{ title: "⛔ Confirm Ban", command: "/admin_ban_confirm" }],
  [{ title: "↩️ Cancel", command: "/admin_ban_cancel" }]
];
Bot.sendInlineKeyboard(keyboard, "⚠️ *Confirm User Restriction*\n\nUser ID: `" + targetId + "`\n\nThis will block access to Maker commands that enforce the access check. It will not block the user from Telegram itself.");
