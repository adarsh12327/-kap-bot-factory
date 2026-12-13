/*CMD
  command: /admin_user
  help: View a registered user profile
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
var targetId = String(params || "").trim();
if (!/^\d{5,20}$/.test(targetId) || targetId === ownerId) {
  Bot.sendMessage("⚠️ Invalid user ID or protected owner account.");
  return;
}
var registry = Bot.getProperty("kap_user_registry", []);
var found = null;
if (Array.isArray(registry)) {
  for (var i = 0; i < registry.length; i++) {
    if (String(registry[i].user_id) === targetId) { found = registry[i]; break; }
  }
}
if (!found) {
  Bot.sendMessage("⚠️ User not found in the tracked directory. Ask them to open the bot with /start first.");
  return;
}
var isBanned = Bot.getProperty("kap_banned_" + targetId, false) === true;
var keyboard = [];
if (isBanned) keyboard.push([{ title: "♻️ Unban User", command: "/admin_unban " + targetId }]);
else keyboard.push([{ title: "⛔ Ban User", command: "/admin_ban " + targetId }]);
keyboard.push([{ title: "⬅️ Back to User List", command: "/admin_users" }]);
Bot.sendInlineKeyboard(
  keyboard,
  "👤 *User Profile*\n\n" +
  "Name: " + String(found.first_name || "User").replace(/[\r\n]/g, " ").slice(0, 64) + "\n" +
  "Username: " + (found.username ? "@" + String(found.username).replace(/[^A-Za-z0-9_]/g, "").slice(0, 32) : "Not available") + "\n" +
  "Telegram ID: `" + targetId + "`\n" +
  "Plan: " + (found.plan || "Free") + "\n" +
  "Joined: " + (found.joined_at || "Unknown") + "\n" +
  "Last seen: " + (found.last_seen_at || "Unknown") + "\n" +
  "Access: " + (isBanned ? "⛔ Restricted" : "🟢 Active") + "\n\n" +
  "This profile contains only details recorded when the user interacted with the Maker bot."
);
