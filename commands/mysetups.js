/*CMD
  command: /mysetups
  help: View saved bot setup configurations
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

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
for (var i = saved.length - 1; i >= 0; i--) {
  var item = saved[i] || {};
  output += "🔹 *" + (item.id || "Unknown ID") + "*\n";
  output += "Theme: " + (item.theme_name || item.theme || "Not set") + "\n";
  output += "Plan: " + (item.plan || "Not set") + "\n";
  output += "Status: " + (item.status || "Prepared") + "\n";
  output += "Created: " + (item.created_at || "Unknown") + "\n\n";
}
output += "ℹ️ These are saved configurations, not deployed Telegram bots.";
Bot.sendMessage(output);
