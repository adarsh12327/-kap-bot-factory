/*CMD
  command: /create_plan_premium
  help: Check Premium plan eligibility
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var theme = User.getProperty("kap_create_selected_theme", "");
if (!theme) {
  Bot.sendMessage("⚠️ Select and apply a theme first using /create.");
  return;
}
var plan = String(User.getProperty("kap_plan", "Free") || "Free").toLowerCase();
if (plan !== "premium") {
  Bot.sendMessage(
    "💎 *Premium Plan*\n\n" +
    "Your account does not currently have an active Premium plan.\n" +
    "Please check /premium for plan information.\n\n" +
    "You can continue with the Free Plan from /create."
  );
  return;
}
User.setProperty("kap_create_pending_plan", "Premium", "string");
Bot.sendMessage(
  "💎 *Premium Plan Verified*\n\n" +
  "Your Premium plan is selected.\n\n" +
  "⚠️ Secure token connection and automatic Bots.Business deployment are not integrated yet. Do not send your BotFather token in this chat."
);
