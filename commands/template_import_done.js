/*CMD
  command: /template_import_done
  help: Legacy no-op; customer template is preloaded in the BB source bot
  need_reply: false
CMD*/
Bot.sendMessage(
  "ℹ️ This customer bot uses the preloaded Bots.Business template source. " +
  "A Git import callback is not required. Send /start to open the bot, then run /setup as its configured owner."
);
