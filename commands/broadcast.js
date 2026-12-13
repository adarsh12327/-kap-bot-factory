/*CMD
  command: /broadcast
  help: Broadcast a message to bot users
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var text = String(params || "").trim();
if (!text) return Bot.sendMessage("Use /broadcast YOUR_MESSAGE");
Bot.sendMessageToAllPrivateChats(text);
Bot.sendMessage("📢 Broadcast request sent to private chats.");
