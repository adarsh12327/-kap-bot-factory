/*CMD
  command: /setup_delete_confirm
  help: Delete the selected saved setup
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


var index = Number(User.getProperty("kap_delete_setup_index", -1));
var saved = User.getProperty("kap_saved_setups", []);
if (!Array.isArray(saved) || index < 0 || index >= saved.length || !saved[index]) {
  Bot.sendMessage("⚠️ Setup not found or already deleted. Open /mysetups again.");
  return;
}
var deletedId = saved[index].id || "Unknown";
saved.splice(index, 1);
User.setProperty("kap_saved_setups", saved, "json");
var registry = Bot.getProperty("kap_setup_registry", []);
if (Array.isArray(registry)) {
  for (var r = registry.length - 1; r >= 0; r--) {
    if (String(registry[r].id) === String(deletedId) && String(registry[r].user_id) === String(user.telegramid)) {
      registry.splice(r, 1);
      break;
    }
  }
  Bot.setProperty("kap_setup_registry", registry, "json");
}
User.setProperty("kap_delete_setup_index", -1, "integer");
User.setProperty("kap_manage_setup_index", -1, "integer");
Bot.sendMessage("✅ *Setup Deleted*\n\nSetup ID: `" + deletedId + "` was removed from your saved configurations.\n\nUse /mysetups to view the remaining setups.");
