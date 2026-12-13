/*CMD
  command: /setup_theme_green
  help: Update saved setup theme
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var index = Number(User.getProperty("kap_manage_setup_index", -1));
var saved = User.getProperty("kap_saved_setups", []);
if (!Array.isArray(saved) || index < 0 || index >= saved.length || !saved[index]) {
  Bot.sendMessage("⚠️ Saved setup not found. Open /mysetups again.");
  return;
}

saved[index].theme = "green_premium";
saved[index].theme_name = "Green Premium";
saved[index].updated_at = new Date().toISOString();
User.setProperty("kap_saved_setups", saved, "json");

Bot.sendMessage(
  "✅ *Theme Updated*\n\n" +
  "Setup ID: `" + saved[index].id + "`\n" +
  "New theme: Green Premium\n\n" +
  "Only the saved configuration was changed. No bot was deployed.\n\n" +
  "Use /mysetups to manage your saved setups."
);
