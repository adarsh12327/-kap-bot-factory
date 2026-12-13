/*CMD
  command: /create_preview_demo
  help: Preview-only customer menu button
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


Bot.sendMessage(
  "👀 *Theme Preview*\n\n" +
  "This is a sample customer-bot menu button. It is only a design preview and does not run a wallet or payment action in the Maker bot.\n\n" +
  "Use the *Apply Theme* button on the preview to continue."
);
