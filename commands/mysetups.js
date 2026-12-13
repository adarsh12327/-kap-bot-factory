/*CMD
  command: /mysetups
  help: View and manage saved bot setup configurations
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/
var accessUserId = String(user.telegramid);
var accessOwnerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + accessUserId, false) === true && accessUserId !== accessOwnerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted. Contact support if you believe this is a mistake.");
  return;
}


var saved = User.getProperty("kap_saved_setups", []);
if (!Array.isArray(saved) || saved.length === 0) {
  Bot.sendMessage(
    "📂 *My Saved Setups*\n\n" +
    "You have no saved bot configurations yet.\n\n" +
    "Use /create to prepare your first setup."
  );
  return;
}

var output = "📂 *My Saved Setups*\n\n";
var keyboard = [];
for (var i = saved.length - 1; i >= 0; i--) {
  var item = saved[i] || {};
  output += "🔹 *" + (item.id || "Unknown ID") + "*\n";
  output += "Theme: " + (item.theme_name || item.theme || "Not set") + "\n";
  output += "Plan: " + (item.plan || "Not set") + "\n";
  output += "Status: " + (item.status || "Prepared") + "\n\n";
  keyboard.push([{ title: "⚙️ Manage " + (item.id || ("Setup " + (i + 1))), command: "/setup_view " + i }]);
}
keyboard.push([{ title: "➕ Create New Setup", command: "/create" }]);
output += "ℹ️ Saved setups are configuration drafts, not deployed bots. Select one below to edit or delete it.";
Bot.sendInlineKeyboard(keyboard, output);
