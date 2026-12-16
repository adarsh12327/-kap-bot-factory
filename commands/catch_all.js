/*CMD
  command: *
  help: Route plain-text replies in the Main Maker setup wizard
  need_reply: false
CMD*/
if (!user || !chat || chat.chat_type !== "private") return;

var raw = String(message || "").trim();
if (!raw || raw.charAt(0) === "/") return;

var messageId = String(request && request.message_id || "");
if (!messageId) {
  Bot.sendMessage("⚠️ Message ID verify nahi ho saka. Please try again.");
  return;
}

// Username step only. This step does not create or install any bot.
if (User.getProperty("kap_create_waiting_for_username", false) === true) {
  var username = raw.replace(/^@/, "");
  if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username)) {
    Bot.sendMessage("❌ Invalid bot username. Example: MyRewardsBot. Try again or send /create_cancel.");
    return;
  }

  var previousId = String(User.getProperty("kap_create_last_username_message_id", "") || "");
  if (previousId === messageId) return;

  User.setProperty("kap_create_last_username_message_id", messageId, "string");
  User.setProperty("kap_create_pending_username", username, "string");
  User.setProperty("kap_create_waiting_for_username", false, "boolean");
  Bot.runCommand("/create_token_input");
  return;
}

// Fail closed for any stale token-waiting state left by an older import.
// This code intentionally contains no BBAdmin.installBot call.
if (User.getProperty("kap_install_waiting_for_token", false) === true) {
  User.setProperty("kap_install_waiting_for_token", false, "boolean");
  User.setProperty("kap_install_processing", false, "boolean");
  User.setProperty("kap_customer_deploy_status", "paused_safe_review", "string");

  if (request && request.message_id) {
    Api.deleteMessage({
      chat_id: chat.chatid,
      message_id: request.message_id,
      on_error: "/token_delete_failed"
    });
  }

  Bot.sendMessage("🛑 Bot installation is currently disabled while the one-token-one-bot protection is being completed. Do not send the token again. No installation was started by this handler.");
  return;
}

// Ignore unrelated plain-text messages.
