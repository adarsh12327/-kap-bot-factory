/*CMD
  command: /reject
  help: Reject a withdrawal request
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var id = String(params || "").trim();
var requests = Bot.getProperty("withdraw_requests", []);
if (!id || !Array.isArray(requests)) return Bot.sendMessage("Use /reject REQUEST_ID");
var found = null;
for (var i = 0; i < requests.length; i++) if (requests[i].id === id) found = requests[i];
if (!found || found.status !== "pending") return Bot.sendMessage("Pending request not found.");
found.status = "rejected";
found.reviewed_at = new Date().toISOString();
Bot.setProperty("withdraw_requests", requests, "json");
Api.sendMessage({ chat_id: found.user_id, text: "❌ Your withdrawal request " + id + " was rejected. Contact support if you need clarification." });
Bot.sendMessage("Request " + id + " rejected. No balance was deducted.");
