/*CMD
  command: /template_import_done
  help: Internal callback after customer template Git import
  need_reply: false
CMD*/
if (Bot.getProperty("kap_customer_mode", false) !== true) {
  return;
}
Bot.setProperty("kap_customer_mode", false, "boolean");
Bot.setProperty("kap_template_import_started", false, "boolean");
Bot.setProperty("kap_template_import_status", "ready", "string");
Bot.runCommand("/start");
