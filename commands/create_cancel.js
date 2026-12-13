/*CMD
  command: /create_cancel
  help: Cancel and clear the current bot setup
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

User.setProperty("kap_create_pending_type", "", "string");
User.setProperty("kap_create_pending_theme", "", "string");
User.setProperty("kap_create_selected_theme", "", "string");
User.setProperty("kap_create_pending_plan", "", "string");
User.setProperty("kap_current_setup_saved", false, "boolean");

Bot.sendMessage(
  "🗑️ *Setup Cancelled*\n\n" +
  "Your current bot setup selection has been cleared.\n\n" +
  "You can start a fresh setup anytime using /create."
);
