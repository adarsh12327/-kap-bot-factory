/*CMD
  command: /retry_template_import
  help: Retry customer template import after a failed or stalled attempt
  need_reply: false
CMD*/
if (Bot.getProperty("kap_customer_mode", false) !== true) {
  Bot.sendMessage("This command is only available during initial customer bot setup.");
  return;
}
var lastAttempt = Number(Bot.getProperty("kap_template_import_requested_at", 0)) || 0;
if (lastAttempt && Date.now() - lastAttempt < 120000) {
  Bot.sendMessage("⏳ The previous template import may still be running. Wait two minutes, then retry if setup has not completed.");
  return;
}
Bot.setProperty("kap_template_import_started", true, "boolean");
Bot.setProperty("kap_template_import_requested_at", Date.now(), "integer");
Bot.sendMessage("🔄 Retrying customer template import from the customer-referral-template branch...");
Bot.importGit({
  branch: "customer-referral-template",
  success: "/template_import_done"
});
