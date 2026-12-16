/*CMD
  command: /bb_launch_error
  help: Handle automatic customer bot launch check network errors
  need_reply: false
CMD*/
if (!user || !chat) { return; }
User.setProperty("kap_customer_deploy_status", "launch_check_error", "string");
Bot.sendMessage("⚠️ The automatic launch checker could not reach the KAP server. The bot installation may still exist. Do not submit the token again; check the Bots.Business bot list and Error Log.");
