/*CMD
  command: /mywithdrawals
  help: View your withdrawal requests
  need_reply: false
CMD*/
var blocked = Bot.getProperty("ban_" + String(user.telegramid), false) === true;
if (blocked) { Bot.sendMessage("⛔ Your access to this bot is restricted."); return; }
var requiredChannels = Bot.getProperty("force_channels", []);
if (Array.isArray(requiredChannels) && requiredChannels.length > 0 && !User.getProperty("kap_ref_joined")) {
  Bot.runCommand("/start");
  return;
}

var requests = Bot.getProperty("withdraw_requests", []);
var mine = [];
if (Array.isArray(requests)) {
  for (var i = 0; i < requests.length; i++) {
    if (String(requests[i].user_id) === String(user.telegramid)) {
      mine.push(requests[i].id + " — ₹" + requests[i].amount + " — " + requests[i].status);
    }
  }
}
Bot.sendMessage(mine.length ? "🧾 *Your Withdrawals*\n\n" + mine.join("\n") : "You have no withdrawal requests yet.");
