/*CMD
  command: /mywithdrawals
  help: View your withdrawal requests
  need_reply: false
CMD*/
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
