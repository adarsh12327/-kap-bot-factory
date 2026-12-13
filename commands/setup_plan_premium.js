/*CMD
  command: /setup_plan_premium
  help: Change saved setup to Premium plan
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
var activePlan = String(User.getProperty("kap_plan", "Free") || "Free").toLowerCase();
if (activePlan !== "premium") {
  Bot.sendMessage("💎 Your account does not have an active Premium plan. This saved setup was not changed. Check /premium for plan information.");
  return;
}
saved[index].plan = "Premium";
saved[index].updated_at = new Date().toISOString();
User.setProperty("kap_saved_setups", saved, "json");
Bot.sendMessage("✅ *Plan Updated*\n\nSetup ID: `" + saved[index].id + "`\nPlan: Premium\n\nOnly this saved draft was changed. No bot was deployed.\n\nUse /mysetups to continue.");
