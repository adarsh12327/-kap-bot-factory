/*CMD
  command: /admin_unban
  help: Remove a user restriction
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
  Bot.sendMessage("⚠️ Invalid target.");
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
Bot.setProperty("kap_banned_" + targetId, false, "boolean");
for (var i = 0; i < registry.length; i++) {
  if (String(registry[i].user_id) === targetId) { registry[i].status = "Active"; break; }
}
Bot.setProperty("kap_user_registry", registry, "json");
Bot.sendMessage("♻️ *User Access Restored*\n\nUser ID: `" + targetId + "`\n\nUse /admin_users to continue.");
