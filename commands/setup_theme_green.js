/*CMD
  command: /setup_theme_green
  help: Update saved setup theme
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
var registry = Bot.getProperty("kap_setup_registry", []);
if (Array.isArray(registry)) {
  for (var r = registry.length - 1; r >= 0; r--) {
    if (String(registry[r].id) === String(saved[index].id) && String(registry[r].user_id) === String(user.telegramid)) {
      registry[r].theme = saved[index].theme_name || saved[index].theme;
      registry[r].plan = saved[index].plan;
      registry[r].updated_at = saved[index].updated_at;
      break;
    }
  }
  Bot.setProperty("kap_setup_registry", registry, "json");
}

Bot.sendMessage(
  "✅ *Theme Updated*\n\n" +
  "Setup ID: `" + saved[index].id + "`\n" +
  "New theme: Green Premium\n\n" +
  "Only the saved configuration was changed. No bot was deployed.\n\n" +
  "Use /mysetups to manage your saved setups."
);
