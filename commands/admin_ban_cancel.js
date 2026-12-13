/*CMD
  command: /admin_ban_cancel
  help: Cancel user restriction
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
User.setProperty("kap_admin_target_id", "", "string");
Bot.sendMessage("↩️ Ban cancelled. No user access was changed.");
