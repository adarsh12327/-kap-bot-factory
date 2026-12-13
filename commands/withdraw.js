/*CMD
  command: /withdraw
  help: Submit a withdrawal request
  need_reply: false
CMD*/
var blocked = Bot.getProperty("ban_" + String(user.telegramid), false) === true;
if (blocked) { Bot.sendMessage("⛔ Your access to this bot is restricted."); return; }
var requiredChannels = Bot.getProperty("force_channels", []);
if (Array.isArray(requiredChannels) && requiredChannels.length > 0 && !User.getProperty("kap_ref_joined")) {
  Bot.runCommand("/start");
  return;
}

var adminId = String(Bot.getProperty("admin_id", "") || "");
if (!/^\\d+$/.test(adminId)) {
  Bot.sendMessage("⚠️ Withdrawals are temporarily unavailable because the administrator has not configured this bot.");
  return;
}
var args = String(params || "").trim();
if (!args) {
  Bot.sendMessage("📤 To request a withdrawal, send:\n/withdraw AMOUNT PAYMENT_DETAILS\n\nExample: /withdraw 100 UPI_ID\n\nDo not share passwords, OTPs or bank PINs.");
  return;
}
var parts = args.split(/\s+/);
var amount = Number(parts.shift());
var details = parts.join(" ").trim();
var min = Number(Bot.getProperty("min_withdrawal", 50)) || 50;
var bal = Libs.ResourcesLib.userRes("balance");
if (!Number.isFinite(amount) || amount <= 0 || !details) {
  Bot.sendMessage("❌ Invalid format. Use /withdraw AMOUNT PAYMENT_DETAILS");
  return;
}
if (amount < min) {
  Bot.sendMessage("❌ Minimum withdrawal is ₹" + min + ".");
  return;
}
if (amount > bal.value()) {
  Bot.sendMessage("❌ Insufficient wallet balance. Available: ₹" + bal.value().toFixed(2));
  return;
}
var requests = Bot.getProperty("withdraw_requests", []);
if (!Array.isArray(requests)) requests = [];
for (var j = 0; j < requests.length; j++) {
  if (String(requests[j].user_id) === String(user.telegramid) && requests[j].status === "pending") {
    Bot.sendMessage("⏳ You already have a pending withdrawal request: " + requests[j].id);
    return;
  }
}
var requestId = "W" + Date.now() + String(user.telegramid).slice(-4);
bal.remove(amount);
requests.push({ id: requestId, user_id: String(user.telegramid), name: user.first_name || "", amount: amount, details: details, status: "pending", reserved: true, created_at: new Date().toISOString() });
Bot.setProperty("withdraw_requests", requests, "json");
if (adminId) {
  Api.sendMessage({ chat_id: adminId, text: "📤 New withdrawal request\nID: " + requestId + "\nUser: " + user.telegramid + "\nAmount: ₹" + amount + "\nPayment details: " + details + "\n\nApprove: /approve " + requestId + "\nReject: /reject " + requestId });
}
Bot.sendMessage("✅ Withdrawal request submitted.\nRequest ID: " + requestId + "\nAmount reserved from your wallet: ₹" + amount + "\nStatus: Pending admin review.");
