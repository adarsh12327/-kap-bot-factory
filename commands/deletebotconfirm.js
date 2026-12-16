/*CMD
  command: /deletebotconfirm
  help: Confirm deletion of one customer bot
  need_reply: false
CMD*/
if (!user || !chat || chat.chat_type !== "private") {
  Bot.sendMessage("⛔ Bot deletion is available only in your private Maker chat.");
  return;
}
var uid = String(user.telegramid);
var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + uid, false) === true && uid !== ownerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted.");
  return;
}
var requestId = String(params || "").trim();
var list = User.getProperty("kap_created_bots", []);
if (!Array.isArray(list)) list = [];
var selected = null;
for (var i = 0; i < list.length; i++) {
  if (String(list[i].request_id || "") === requestId) {
    selected = list[i];
    break;
  }
}
if (!selected || !/^KAP[0-9A-Z_]{8,40}$/.test(requestId)) {
  Bot.sendMessage("⚠️ This bot request is not in your account. Nothing was deleted.");
  return;
}
var makerUsername = String(Bot.getProperty("bot_username", "") || "").replace(/^@/, "");
if (!/^[A-Za-z0-9_]{5,32}$/.test(makerUsername)) {
  Bot.sendMessage("⚙️ Maker username is not configured. Deletion was not started; ask the Maker owner to check /bb_setup.");
  return;
}
var username = String(selected.username || "unknown").replace(/^@/, "");
var deleteUrl = "https://kap-bot-factory.vercel.app/api/bb-delete?request_id=" +
  encodeURIComponent(requestId) + "&admin_id=" + encodeURIComponent(uid) +
  "&confirm=yes&maker_username=" + encodeURIComponent(makerUsername);
Bot.sendInlineKeyboard([
  [{ title: "🗑️ Confirm & delete in Bots.Business", url: deleteUrl }],
  [{ title: "↩️ Cancel", command: "/mybots" }]
],
"⚠️ *FINAL BOT DELETION CONFIRMATION*\n━━━━━━━━━━━━━━━━━━\n\nBot: @" + username +
"\nRequest: `" + requestId + "`\n\nTap the delete link above to remove this exact bot from Bots.Business. The result page will provide a button to return here and clean its My Bots record.\n\nThis cannot be undone. The Main Maker and template source are excluded.");
