/*CMD
  command: /admin_user_search
  help: Search tracked users by ID, name or username
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (!ownerId || String(user.telegramid) !== ownerId) {
  Bot.sendMessage("⛔ Access denied.");
  return;
}
var query = String(params || "").trim().toLowerCase().replace(/^@/, "");
if (query.length < 2) {
  Bot.sendMessage("🔎 *User Search*\n\nUse: `/admin_user_search QUERY`\n\nSearch by Telegram ID, first name or username.");
  return;
}
var registry = Bot.getProperty("kap_user_registry", []);
if (!Array.isArray(registry) || registry.length === 0) {
  Bot.sendMessage("No users are currently recorded in the directory.");
  return;
}
var matches = [];
for (var i = registry.length - 1; i >= 0; i--) {
  var item = registry[i] || {};
  var id = String(item.user_id || "").toLowerCase();
  var name = String(item.first_name || "").toLowerCase();
  var username = String(item.username || "").toLowerCase();
  if (id.indexOf(query) !== -1 || name.indexOf(query) !== -1 || username.indexOf(query) !== -1) {
    matches.push(item);
    if (matches.length >= 15) break;
  }
}
if (matches.length === 0) {
  Bot.sendMessage("🔎 No matching user found in the tracked directory.");
  return;
}
var output = "🔎 *User Search Results*\n\nMatches shown: " + matches.length + "\n\n";
var keyboard = [];
for (var j = 0; j < matches.length; j++) {
  var result = matches[j];
  var name = String(result.first_name || "User").replace(/[\r\n]/g, " ").slice(0, 25);
  var status = Bot.getProperty("kap_banned_" + String(result.user_id), false) === true ? "⛔" : "🟢";
  output += status + " *" + name + "*";
  if (result.username) output += " (@" + String(result.username).replace(/[^A-Za-z0-9_]/g, "").slice(0, 32) + ")";
  output += "\nID: `" + result.user_id + "`\n\n";
  keyboard.push([{ title: status + " " + name, command: "/admin_user " + result.user_id }]);
}
keyboard.push([{ title: "⬅️ User List", command: "/admin_users" }]);
Bot.sendInlineKeyboard(keyboard, output);
