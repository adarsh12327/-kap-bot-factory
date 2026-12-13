/*CMD
  command: /approve
  help: Approve a withdrawal request
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var id = String(params || "").trim();
var requests = Bot.getProperty("withdraw_requests", []);
if (!id || !Array.isArray(requests)) return Bot.sendMessage("Use /approve REQUEST_ID");
var found = null;
for (var i = 0; i < requests.length; i++) if (requests[i].id === id) found = requests[i];
if (!found || found.status !== "pending") return Bot.sendMessage("Pending request not found.");
found.status = "approved";
found.reviewed_at = new Date().toISOString();
Bot.setProperty("withdraw_requests", requests, "json");
Api.sendMessage({ chat_id: found.user_id, text: "✅ Your withdrawal request " + id + " for ₹" + found.amount + " has been approved. Please allow payment processing time." });
Bot.sendMessage("✅ Approved " + id + ". The wallet amount was reserved when the request was submitted. Send the actual payment separately.");
