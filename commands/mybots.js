/*CMD
  command: /mybots
  help: View customer bot installation requests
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
  Bot.sendMessage("🤖 *My Bots*\n\nYou have no customer bot installation requests yet.\n\nTap Create New Bot to start.");
  return;
}
var output = "🤖 *My Bots*\n\n";
for (var i = 0; i < list.length; i++) {
  var item = list[i] || {};
  var username = String(item.username || "").replace(/^@/, "");
  output += (i + 1) + ". @" + (username || "unknown") + "\n";
  output += "   Theme: " + String(item.theme || "Not set").replace(/_/g, " ") + "\n";
  output += "   Plan: " + (item.plan || "Not set") + "\n";
  var shownStatus = item.status === "bot_started" ? "Bot responded to /start" : (item.status === "install_requested" ? "Install request submitted — awaiting customer bot confirmation" : (item.status || "Unknown"));
  output += "   Status: " + shownStatus + "\n";
  if (username) output += "   Open: https://t.me/" + username + "\n";
  output += "   Request: " + (item.request_id || "Not available") + "\n\n";
}
output += "Note: Install requested is not the same as LIVE. Open the customer bot and send /start to confirm it is responding.";
Bot.sendMessage(output);
