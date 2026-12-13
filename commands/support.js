/*CMD
  command: /support
  help: Contact KAP Bot Factory support
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var supportName = String(Bot.getProperty("support_username", "") || "").trim();
if (supportName) {
  if (supportName.charAt(0) !== "@") supportName = "@" + supportName;
  Bot.sendMessage("💬 *KAP Bot Factory Support*\n\nContact our support administrator: " + supportName);
} else {
  Bot.sendMessage("💬 *KAP Bot Factory Support*\n\nSupport contact has not been configured yet. Please try again later.");
}
