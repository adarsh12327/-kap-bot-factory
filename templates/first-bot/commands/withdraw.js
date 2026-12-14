/*CMD
  command: /withdraw
  help: Submit a withdrawal request
  need_reply: false
CMD*/
if (Bot.getProperty("ban_" + String(user.telegramid), false) === true) {
  Bot.sendMessage("⛔ Your access to this bot is restricted.");
  return;
}
var requiredChannels = Bot.getProperty("force_channels", []);
if (Array.isArray(requiredChannels) && requiredChannels.length > 0 && !User.getProperty("kap_ref_joined")) {
  Bot.runCommand("/start");
  return;
}
var adminId = String(Bot.getProperty("admin_id", "") || "");
if (!/^\d+$/.test(adminId)) {
  Bot.sendMessage("⚠️ Withdrawals are temporarily unavailable because the administrator has not configured this bot.");
  return;
}
var args = String(params || "").trim();
if (!args) {
  Bot.sendMessage("📤 Send /withdraw AMOUNT\n\nFirst save your UPI ID using /addupi.\nExample: /withdraw 100\n\nNever share your UPI PIN or OTP.");
  return;
}
var amount = Number(args.split(/\s+/)[0]);
var upi = String(User.getProperty("kap_upi_id", "") || "");
var min = Number(Bot.getProperty("min_withdrawal", 50)) || 50;
var bal = Libs.ResourcesLib.userRes("balance");
if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(amount)) {
  Bot.sendMessage("❌ Invalid amount. Use /withdraw AMOUNT");
  return;
}
if (!upi) {
  Bot.sendMessage("💳 First add your UPI ID with /addupi, then request withdrawal.");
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
requests.push({
  id: requestId,
  user_id: String(user.telegramid),
  name: String(user.first_name || "").slice(0, 64),
  amount: amount,
  upi_id: upi,
  status: "pending",
  reserved: true,
  created_at: new Date().toISOString()
});
Bot.setProperty("withdraw_requests", requests, "json");
Api.sendMessage({
  chat_id: adminId,
  text: "📤 New withdrawal request\nID: " + requestId +
    "\nUser ID: " + user.telegramid +
    "\nAmount: ₹" + amount +
    "\nUPI ID: " + upi +
    "\n\nApprove: /approve " + requestId +
    "\nReject: /reject " + requestId
});
Bot.sendMessage("✅ Withdrawal request submitted.\nRequest ID: " + requestId +
  "\nAmount reserved: ₹" + amount + "\nStatus: Pending admin review.");
