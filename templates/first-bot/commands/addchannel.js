/*CMD
  command: /addchannel
  help: Add a force-join channel
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var p = String(params || "").trim().split(/\s+/);
if (p.length < 2) return Bot.sendMessage("Format: /addchannel @channel https://t.me/channel\nMake this bot an administrator in the channel first.");
var chatId = p[0], url = p[1];
if (!(chatId.charAt(0) === "@" || chatId.indexOf("-100") === 0) || url.indexOf("https://t.me/") !== 0) {
  return Bot.sendMessage("❌ Invalid channel ID or Telegram invite URL.");
}
var channels = Bot.getProperty("force_channels", []);
if (!Array.isArray(channels)) channels = [];
for (var i = 0; i < channels.length; i++) {
  if (String(channels[i].chat_id) === chatId) return Bot.sendMessage("This channel is already in the force-join list.");
}
channels.push({ chat_id: chatId, url: url, title: chatId });
Bot.setProperty("force_channels", channels, "json");
Bot.sendMessage("✅ Channel added. The bot must be an administrator in this channel so membership checks work.");
