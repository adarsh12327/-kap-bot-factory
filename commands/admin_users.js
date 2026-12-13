/*CMD
  command: /admin_users
  help: Browse registered users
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
var registry = Bot.getProperty("kap_user_registry", []);
if (!Array.isArray(registry) || registry.length === 0) {
  Bot.sendMessage("👥 *User Management*\n\nNo users have been added to the directory yet. Users are recorded when they open the bot using /start.");
  return;
}
var rawPage = String(params || "0").trim();
var page = /^\d+$/.test(rawPage) ? Number(rawPage) : 0;
var pageSize = 10;
var totalPages = Math.max(1, Math.ceil(registry.length / pageSize));
if (page >= totalPages) page = totalPages - 1;
var start = Math.max(0, registry.length - (page + 1) * pageSize);
var end = registry.length - page * pageSize;
var output = "👥 *User Management*\n\n";
output += "Tracked users: " + registry.length + (registry.length >= 5000 ? " (directory cap reached)" : "") + "\n";
output += "Page: " + (page + 1) + "/" + totalPages + "\n\n";
var keyboard = [];
for (var i = end - 1; i >= start; i--) {
  var item = registry[i] || {};
  var displayName = String(item.first_name || "User").replace(/[\r\n]/g, " ").slice(0, 28);
  var status = Bot.getProperty("kap_banned_" + String(item.user_id), false) === true ? "⛔" : "🟢";
  output += status + " *" + displayName + "*";
  if (item.username) output += " (@" + String(item.username).replace(/[^A-Za-z0-9_]/g, "").slice(0, 32) + ")";
  output += "\nID: `" + item.user_id + "`\nPlan: " + (item.plan || "Free") + "\n\n";
  keyboard.push([{ title: status + " " + displayName.slice(0, 24) + " · " + item.user_id, command: "/admin_user " + item.user_id }]);
}
var nav = [];
if (page > 0) nav.push({ title: "⬅️ Newer", command: "/admin_users " + (page - 1) });
if (page + 1 < totalPages) nav.push({ title: "Older ➡️", command: "/admin_users " + (page + 1) });
if (nav.length) keyboard.push(nav);
keyboard.push([{ title: "⬅️ Admin Panel", command: "/admin" }]);
output += "Select a user to inspect their profile and access status.\nSearch: /admin_user_search QUERY";
Bot.sendInlineKeyboard(keyboard, output);
