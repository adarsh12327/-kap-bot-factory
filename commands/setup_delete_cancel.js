/*CMD
  command: /setup_delete_cancel
  help: Cancel saved setup deletion
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/
var accessUserId = String(user.telegramid);
var accessOwnerId = String(Bot.getProperty("owner_id", "") || "");
if (Bot.getProperty("kap_banned_" + accessUserId, false) === true && accessUserId !== accessOwnerId) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted. Contact support if you believe this is a mistake.");
  return;
}


User.setProperty("kap_delete_setup_index", -1, "integer");
Bot.sendMessage("↩️ Deletion cancelled. Your saved setup has not been changed.\n\nUse /mysetups to continue.");
