/*CMD
  command: /retry_template_import
  help: Retry customer template import if the cloned bot setup is still pending
  need_reply: false
CMD*/
if (Bot.getProperty("kap_customer_mode", false) !== true) {
  Bot.sendMessage("This command is only available during initial customer bot setup.");
  return;
}
if (Bot.getProperty("kap_template_import_started", false) === true) {
  Bot.sendMessage("⚙️ Template import is already marked as running. Check the BB error log before retrying.");
  return;
}
Bot.setProperty("kap_template_import_started", true, "boolean");
Bot.sendMessage("🔄 Retrying customer template import...");
Bot.importGit({
  branch: "customer-referral-template",
  success: "/template_import_done"
});
