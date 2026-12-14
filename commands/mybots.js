/*CMD
  command: /mybots
  help: View bots created through KAP Bot Factory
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

var status = String(User.getProperty("kap_create_status", "") || "");
var tokenStatus = String(User.getProperty("kap_customer_bot_token_status", "") || "");
if (status === "token_received_test_only" && tokenStatus === "received_test_only") {
  var theme = String(User.getProperty("kap_customer_bot_token_theme", "Not selected") || "Not selected");
  var plan = String(User.getProperty("kap_customer_bot_token_plan", "Not selected") || "Not selected");
  Bot.sendMessage(
    "🤖 *My Bots / Current Setup*\n\n" +
    "• Template: Referral Earning + Force Join\n" +
    "• Theme: " + theme.replace(/_/g, " ") + "\n" +
    "• Plan: " + plan + "\n" +
    "• Status: Token received — test only\n\n" +
    "⚠️ Customer bot has not been created or started yet. BB API creation and Git import are still pending."
  );
  return;
}

var botList = User.getProperty("kap_created_bots", []);
if (!Array.isArray(botList) || botList.length === 0) {
  Bot.sendMessage(
    "🤖 *My Bots*\n\n" +
    "You have no deployed customer bots yet.\n\n" +
    "Tap *Create New Bot* to start a setup."
  );
  return;
}

var output = "🤖 *My Bots*\n\n";
for (var i = 0; i < botList.length; i++) {
  var item = botList[i] || {};
  output += (i + 1) + ". @" + (item.username || "unknown") + "\n";
  output += "   Status: " + (item.status || "Unknown") + "\n";
  output += "   Bot ID: " + (item.id || "Not available") + "\n\n";
}
Bot.sendMessage(output);
