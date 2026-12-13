/*CMD
  command: /channels
  help: List force-join channels
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var channels = Bot.getProperty("force_channels", []);
if (!Array.isArray(channels) || channels.length === 0) return Bot.sendMessage("No force-join channels configured. Add one with /addchannel @channel https://t.me/channel");
var lines = [];
for (var i = 0; i < channels.length; i++) lines.push((i + 1) + ". " + channels[i].chat_id + " — " + channels[i].url);
Bot.sendMessage("📋 *Force-Join Channels*\n\n" + lines.join("\n") + "\n\nRemove with /removechannel NUMBER");
