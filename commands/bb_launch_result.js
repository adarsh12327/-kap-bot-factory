/*CMD
  command: /bb_launch_result
  help: Process automatic customer bot launch result
  need_reply: false
CMD*/
if (!user || !chat || http_status == null) { return; }
var nl = String.fromCharCode(10);
var statusCode = Number(http_status);
var requestId = String(User.getProperty("kap_launch_request_id", "") || "");
if (!/^KAP[0-9A-Z_]{8,40}$/.test(requestId)) { return; }
var data = {};
try { data = JSON.parse(String(content || "{}")); }
catch (e) {
  Bot.sendMessage("⚠️ Auto-launch check returned an unreadable response. Check the Main Maker Error Log.");
  return;
}
var list = User.getProperty("kap_created_bots", []);
if (!Array.isArray(list)) list = [];
var matchedIndex = -1;
for (var i = 0; i < list.length; i++) {
  if (String((list[i] || {}).request_id || "") === requestId) { matchedIndex = i; break; }
}
if (statusCode === 200 && data.status === "started") {
  if (matchedIndex >= 0) {
    list[matchedIndex].status = "bot_started";
    list[matchedIndex].bot_id = String(data.botId || "");
    list[matchedIndex].started_at = new Date().toISOString();
    User.setProperty("kap_created_bots", list, "json");
  }
  User.setProperty("kap_customer_deploy_status", "bot_started", "string");
  Bot.sendMessage("🟢 *CUSTOMER BOT IS LIVE*" + nl + nl + "Request: " + requestId + nl + "BB Bot ID: " + String(data.botId || "confirmed") + nl + nl + "Automatic launch was verified by the Bots.Business API.");
  return;
}
if (statusCode === 409 && data.status === "telegram_bot_already_registered") {
  if (matchedIndex >= 0) {
    list[matchedIndex].status = "telegram_bot_already_registered";
    list[matchedIndex].bot_id = String(data.botId || "");
    User.setProperty("kap_created_bots", list, "json");
  }
  User.setProperty("kap_customer_deploy_status", "telegram_bot_already_registered", "string");
  Bot.sendMessage("⚠️ *THIS TELEGRAM BOT IS ALREADY IN BOTS.BUSINESS*" + nl + nl + "Request: " + requestId + nl + "BB Bot ID: " + String(data.botId || "not returned") + nl + nl + "To prevent another clone, automatic installation was stopped. Check the existing bot in Bots.Business. Do not submit the same token again.");
  return;
}
if (statusCode === 409 || data.status === "duplicate_clones_detected") {
  if (matchedIndex >= 0) {
    list[matchedIndex].status = "duplicate_clones_detected";
    list[matchedIndex].duplicate_count = Number(data.matchingBots || 0);
    list[matchedIndex].duplicate_bot_ids = Array.isArray(data.botIds) ? data.botIds : [];
    User.setProperty("kap_created_bots", list, "json");
  }
  User.setProperty("kap_customer_deploy_status", "duplicate_clones_detected", "string");
  Bot.sendMessage("🚨 *DUPLICATE CLONES DETECTED*" + nl + nl + "Request: " + requestId + nl + "Matching BB bots: " + Number(data.matchingBots || 0) + nl + "BB IDs: " + (Array.isArray(data.botIds) ? data.botIds.join(", ") : "Check BB bot list") + nl + nl + "Automatic launch was stopped. Do not create this bot again. Review the BB bot list before deleting any duplicate.");
  return;
}
if (statusCode === 422 || data.status === "launch_rejected") {
  if (matchedIndex >= 0) {
    list[matchedIndex].status = "launch_rejected";
    list[matchedIndex].launch_reason = String(data.reason || "bb_rejected_launch");
    list[matchedIndex].bot_id = String(data.botId || "");
    User.setProperty("kap_created_bots", list, "json");
  }
  User.setProperty("kap_customer_deploy_status", "launch_rejected", "string");
  Bot.sendMessage("❌ *BOTS.BUSINESS REJECTED AUTO-LAUNCH*" + nl + nl + "Request: " + requestId + nl + "Reason: " + String(data.reason || "unknown") + nl + "BB Bot ID: " + String(data.botId || "not returned") + nl + nl + "The customer bot was installed but BB did not start it. Open this bot in Bots.Business and review its status / Error Log. Do not submit the token again.");
  return;
}
var attempt = Number(User.getProperty("kap_launch_check_attempt", 0)) || 0;
if ((statusCode === 202 || statusCode === 502) && attempt < 4) {
  attempt++;
  User.setProperty("kap_launch_check_attempt", attempt, "integer");
  Bot.run({ command: "/bb_launch_check", run_after: 150, label: "kap-launch-" + requestId, user_id: user.id, chat_id: chat.id });
  Bot.sendMessage("⏳ Customer bot is not confirmed LIVE yet (" + (attempt + 1) + "/5 checks). I will retry automatically in about 2.5 minutes. Do not send the token again.");
  return;
}
if (matchedIndex >= 0) {
  list[matchedIndex].status = "launch_pending";
  User.setProperty("kap_created_bots", list, "json");
}
User.setProperty("kap_customer_deploy_status", "launch_pending", "string");
Bot.sendMessage("⚠️ *BOT NOT YET CONFIRMED LIVE*" + nl + nl + "Request: " + requestId + nl + "API status: " + String(data.status || ("HTTP " + statusCode)) + (data.reason ? nl + "Reason: " + String(data.reason) : "") + nl + nl + "Automatic checks finished. Open the customer bot and send /start, then check Bots.Business status and Error Log. The install claim remains locked; do not resubmit the token.");
