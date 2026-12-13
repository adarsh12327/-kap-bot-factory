/*CMD
  command: /admin_ban_confirm
  help: Confirm user restriction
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
var targetId = String(User.getProperty("kap_admin_target_id", "") || "");
if (!/^\d{5,20}$/.test(targetId) || targetId === ownerId) {
  Bot.sendMessage("⚠️ No valid pending user restriction. Open the user profile again.");
  return;
}
Bot.setProperty("kap_banned_" + targetId, true, "boolean");
var registry = Bot.getProperty("kap_user_registry", []);
if (Array.isArray(registry)) {
  for (var i = 0; i < registry.length; i++) {
    if (String(registry[i].user_id) === targetId) { registry[i].status = "Banned"; break; }
  }
  Bot.setProperty("kap_user_registry", registry, "json");
}
User.setProperty("kap_admin_target_id", "", "string");
Bot.sendMessage("⛔ *User Restricted*\n\nUser ID: `" + targetId + "`\nAccess checks will deny this account on protected Maker commands.\n\nUse /admin_users to continue.");
