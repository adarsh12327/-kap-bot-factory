/*CMD
  command: /bb_launch_check
  help: Verify and start the customer's installed bot
  need_reply: false
CMD*/
if (!user || !chat) { return; }
var requestId = String(User.getProperty("kap_launch_request_id", "") || "");
var adminId = String(user.telegramid || "");
var telegramBotId = String(User.getProperty("kap_launch_telegram_bot_id", "") || "");
var createdBots = User.getProperty("kap_created_bots", []);
if (!Array.isArray(createdBots)) createdBots = [];
var botUsername = "";
for (var i = 0; i < createdBots.length; i++) {
  if (String((createdBots[i] || {}).request_id || "") === requestId) {
    botUsername = String(createdBots[i].username || "").replace(/^@/, "");
    break;
  }
}
if (!/^KAP[0-9A-Z_]{8,40}$/.test(requestId) || !/^\d{5,20}$/.test(adminId) ||
    (!/^\d{5,15}$/.test(telegramBotId) && !/^[A-Za-z0-9_]{5,32}$/.test(botUsername))) {
  return;
}
var url = "https://kap-bot-factory.vercel.app/api/bb-launch?request_id=" +
  encodeURIComponent(requestId) + "&admin_id=" + encodeURIComponent(adminId) +
  ( /^\d{5,15}$/.test(telegramBotId) ? "&telegram_bot_id=" + encodeURIComponent(telegramBotId) : "&bot_username=" + encodeURIComponent(botUsername) );
HTTP.get({
  url: url,
  success: "/bb_launch_result",
  error: "/bb_launch_error"
});
