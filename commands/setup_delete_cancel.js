/*CMD
  command: /setup_delete_cancel
  help: Cancel saved setup deletion
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

User.setProperty("kap_delete_setup_index", -1, "integer");
Bot.sendMessage("↩️ Deletion cancelled. Your saved setup has not been changed.\n\nUse /mysetups to continue.");
