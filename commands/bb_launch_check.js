/*CMD
  command: /bb_launch_check
  help: Verify and start the customer's installed bot
  need_reply: false
CMD*/
if (!user || !chat) { return; }
var requestId = String(User.getProperty("kap_launch_request_id", "") || "");
var adminId = String(user.telegramid || "");
if (!/^KAP[0-9A-Z_]{8,40}$/.test(requestId) || !/^\d{5,20}$/.test(adminId)) {
  return;
}
var url = "https://kap-bot-factory.vercel.app/api/bb-launch?request_id=" +
  encodeURIComponent(requestId) + "&admin_id=" + encodeURIComponent(adminId);
HTTP.get({
  url: url,
  success: "/bb_launch_result",
  error: "/bb_launch_error"
});
