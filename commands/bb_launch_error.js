/*CMD
  command: /bb_launch_error
  help: Retry temporary network failures during customer bot launch verification
  need_reply: false
CMD*/
if (!user || !chat) { return; }
var nl = String.fromCharCode(10);
var requestId = String(User.getProperty("kap_launch_request_id", "") || "");
if (!/^KAP[0-9A-Z_]{8,40}$/.test(requestId)) { return; }
var attempt = Number(User.getProperty("kap_launch_check_attempt", 0)) || 0;
if (attempt < 4) {
  attempt++;
  User.setProperty("kap_launch_check_attempt", attempt, "integer");
  User.setProperty("kap_customer_deploy_status", "launch_check_retrying", "string");
  Bot.run({
    command: "/bb_launch_check",
    run_after: 150,
    label: "kap-launch-" + requestId,
    user_id: user.id,
    chat_id: chat.id
  });
  Bot.sendMessage("⚠️ The KAP launch checker had a temporary network error." + nl + "Automatic retry " + (attempt + 1) + "/5 is scheduled in about 2.5 minutes." + nl + "Do not submit the BotFather token again.");
  return;
}
User.setProperty("kap_customer_deploy_status", "launch_check_error", "string");
Bot.sendMessage("⚠️ *AUTO-LAUNCH CHECK COULD NOT CONNECT*" + nl + nl + "Five automatic checks were attempted, but the KAP server could not be reached." + nl + "Your installation may still exist. Check the Bots.Business bot list and Error Log. Do not submit the token again.");
