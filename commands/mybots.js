/*CMD
  command: /mybots
  help: View, open and manage your customer bots
  need_reply: false
CMD*/
var uid = String(user.telegramid);
var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + uid, false) === true && uid !== ownerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted.");
  return;
}
var list = User.getProperty("kap_created_bots", []);
if (!Array.isArray(list) || list.length === 0) {
  Bot.sendMessage("🤖 *MY BOTS*\n\nYou have no customer bots yet.\n\nTap Create New Bot to get started.");
  return;
}
var buttons = [];
var output = "🤖 *MY BOTS*\n━━━━━━━━━━━━━━━━━━\n\n";
for (var i = 0; i < list.length; i++) {
  var item = list[i] || {};
  var username = String(item.username || "").replace(/^@/, "");
  var requestId = String(item.request_id || "");
  var theme = String(item.theme || "Not set").replace(/_/g, " ");
  var plan = String(item.plan || "Not set");
  var status = item.status === "bot_started" ? "🟢 LIVE — responded to /start" :
    (item.status === "install_requested" ? "🟡 INSTALL REQUESTED — not yet confirmed" : "⚪ " + String(item.status || "UNKNOWN").toUpperCase());
  output += "🤖 *" + (i + 1) + ". @" + (username || "unknown") + "*\n";
  output += "🎨 Theme: " + theme + "  •  💎 Plan: " + plan + "\n";
  output += "📡 Status: " + status + "\n";
  output += "🆔 Request: `" + (requestId || "Not available") + "`\n";
  if (username) output += "🔗 https://t.me/" + username + "\n";
  output += "━━━━━━━━━━━━━━━━━━\n\n";
  if (username) buttons.push([{title:"🚀 Open @" + username, url:"https://t.me/" + username}]);
  if (requestId) buttons.push([{title:"🗑️ Delete @" + (username || "bot"), command:"/deletebot " + requestId}]);
}
output += "ℹ️ LIVE status appears only after the customer bot responds to /start.\nSelect Delete to review a bot before removal.";
Bot.sendInlineKeyboard(buttons, output);
