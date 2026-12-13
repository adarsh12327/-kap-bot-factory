/*CMD
  command: /setup_plan_free
  help: Change saved setup to Free plan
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
saved[index].plan = "Free";
saved[index].updated_at = new Date().toISOString();
User.setProperty("kap_saved_setups", saved, "json");
Bot.sendMessage("✅ *Plan Updated*\n\nSetup ID: `" + saved[index].id + "`\nPlan: Free\n\nOnly this saved draft was changed. No bot was deployed.\n\nUse /mysetups to continue.");
