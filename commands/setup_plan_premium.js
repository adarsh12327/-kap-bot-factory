/*CMD
  command: /setup_plan_premium
  help: Change saved setup to Premium plan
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
var activePlan = String(User.getProperty("kap_plan", "Free") || "Free").toLowerCase();
if (activePlan !== "premium") {
  Bot.sendMessage("💎 Your account does not have an active Premium plan. This saved setup was not changed. Check /premium for plan information.");
  return;
}
saved[index].plan = "Premium";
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
Bot.sendMessage("✅ *Plan Updated*\n\nSetup ID: `" + saved[index].id + "`\nPlan: Premium\n\nOnly this saved draft was changed. No bot was deployed.\n\nUse /mysetups to continue.");
