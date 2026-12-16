/*CMD
  command: /deletebot
  help: Review a customer bot deletion request
  need_reply: false
CMD*/
var requestId = String(params || "").trim();
var list = User.getProperty("kap_created_bots", []);
if (!Array.isArray(list)) list = [];
var found = null;
for (var i = 0; i < list.length; i++) {
  if (String(list[i].request_id || "") === requestId) { found = list[i]; break; }
}
if (!found || !requestId) {
  Bot.sendMessage("⚠️ Bot record not found in your account. Open /mybots and select the correct bot.");
  return;
}
var username = String(found.username || "unknown").replace(/^@/, "");
Bot.sendInlineKeyboard([
  [{title:"🗑️ Yes, delete this bot",command:"/deletebotconfirm " + requestId}],
  [{title:"↩️ Cancel",command:"/mybots"}]
],
"⚠️ *CONFIRM BOT DELETION*\n━━━━━━━━━━━━━━━━━━\n\nBot: @" + username +
"\nRequest: `" + requestId + "`\n\nThis permanently deletes the selected customer bot and its Bots.Business data. This cannot be undone.\n\nMain Maker Bot and template source are not included.");
