/*CMD
  command: /deletebotconfirm
  help: Permanently delete one of your customer bots after confirmation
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
var index = -1;
for (var i = 0; i < list.length; i++) {
  if (String(list[i].request_id || "") === requestId) { index = i; break; }
}
if (index < 0 || !/^KAP[0-9A-Z_]{8,40}$/.test(requestId)) {
  Bot.sendMessage("⚠️ This bot request is not in your account. Nothing was deleted.");
  return;
}
var selected = list[index];
var username = String(selected.username || "unknown").replace(/^@/, "");
Bot.sendMessage("⏳ Verifying ownership and deleting @" + username + " in Bots.Business. Please wait; do not press Delete again.");
Command.setValue("kap_delete_url",
  "https://kap-bot-factory.vercel.app/api/bb-delete?request_id=" +
  encodeURIComponent(requestId) + "&admin_id=" +
  encodeURIComponent(uid) + "&confirm=yes"
);
->(<kap_delete_url>)
if (content) {
  var result = null;
  try { result = JSON.parse(content); } catch (e) {}
  if (result && result.status === "deleted") {
    var latest = User.getProperty("kap_created_bots", []);
    if (!Array.isArray(latest)) latest = [];
    var kept = [];
    for (var j = 0; j < latest.length; j++) {
      if (String(latest[j].request_id || "") !== requestId) kept.push(latest[j]);
    }
    User.setProperty("kap_created_bots", kept, "json");
    User.setProperty("created_bots_count", kept.length, "integer");
    if (selected.telegram_bot_id) {
      Bot.setProperty("kap_install_token_" + String(selected.telegram_bot_id), "", "string");
    }
    Bot.sendMessage("✅ *Bot deleted successfully*\n\n@" + username + " was deleted from Bots.Business. Its My Bots record has been removed.");
  } else if (result && result.status === "multiple_matches_no_delete") {
    Bot.sendMessage("🛑 Multiple BB bots matched this request. Nothing was deleted. Owner review is required.");
  } else if (result && result.status === "owned_bot_not_found") {
    Bot.sendMessage("⚠️ Bots.Business could not find this exact customer bot. Your My Bots record was kept; nothing was deleted.");
  } else {
    Bot.sendMessage("⚠️ Deletion could not be confirmed. Your My Bots record was kept. Check Bots.Business before trying again.");
  }
} else {
  Bot.sendMessage("⚠️ No deletion response was received. Your My Bots record was kept. Check Bots.Business before retrying.");
}
