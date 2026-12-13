/*CMD
  command: /unban
  help: Unblock a user by Telegram ID
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var target = String(params || "").trim();
if (!/^\d+$/.test(target)) return Bot.sendMessage("Use /unban TELEGRAM_USER_ID");
Bot.setProperty("ban_" + target, false, "boolean");
Bot.sendMessage("✅ User " + target + " has been unblocked.");
