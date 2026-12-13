/*CMD
  command: /removechannel
  help: Remove a force-join channel by list number
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var channels = Bot.getProperty("force_channels", []);
if (!Array.isArray(channels) || channels.length === 0) return Bot.sendMessage("No force-join channels configured.");
var n = Number(String(params || "").trim());
if (!Number.isInteger(n) || n < 1 || n > channels.length) return Bot.sendMessage("Use /channels to see numbers, then /removechannel NUMBER");
channels.splice(n - 1, 1);
Bot.setProperty("force_channels", channels, "json");
Bot.sendMessage("✅ Force-join channel removed.");
