/*CMD
  command: /premium
  help: View premium plans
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


var planText = Bot.getProperty("premium_plan_text", "");
if (planText) {
  Bot.sendMessage("💎 *Premium Plan*\n\n" + planText);
} else {
  Bot.sendMessage(
    "💎 *Premium Plan*\n\n" +
    "The Free plan is currently available.\n" +
    "Premium prices, limits and benefits have not been configured yet.\n\n" +
    "No payment is required at this stage."
  );
}
