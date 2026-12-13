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
var bal = Libs.ResourcesLib.anotherUserRes("balance", found.user_id);
if (bal.value() < found.amount) return Bot.sendMessage("❌ User balance is now insufficient. Review manually; request not approved.");
bal.remove(found.amount);
found.status = "approved";
found.reviewed_at = new Date().toISOString();
Bot.setProperty("withdraw_requests", requests, "json");
Api.sendMessage({ chat_id: found.user_id, text: "✅ Your withdrawal request " + id + " for ₹" + found.amount + " has been approved. Please allow payment processing time." });
Bot.sendMessage("✅ Approved " + id + ". Remember to send the actual payment separately.");
