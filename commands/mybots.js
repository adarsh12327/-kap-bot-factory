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


var botList = User.getProperty("kap_created_bots", []);
if (!Array.isArray(botList) || botList.length === 0) {
  Bot.sendMessage(
    "🤖 *My Bots*\n\n" +
    "You have not created any bots through KAP Bot Factory yet.\n\n" +
    "Tap *Create New Bot* to see the current creation status."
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
