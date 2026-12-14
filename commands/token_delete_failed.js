/*CMD
  command: /token_delete_failed
  help: Warn when Telegram could not delete a submitted token message
  need_reply: false
CMD*/
if (!options || !options.error) return;
Bot.sendMessage("⚠️ Telegram could not delete the BotFather token message automatically. Please delete that message manually from this private chat now. The Maker does not save the token in User Properties.");
