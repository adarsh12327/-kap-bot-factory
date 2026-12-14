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
var adminId = String(Bot.getProperty("admin_id", "") || "");
var factory = String(Bot.getProperty("kap_factory_username", "") || "").replace(/^@/, "");
var requestId = String(Bot.getProperty("kap_factory_request_id", "") || "");
if (/^\d+$/.test(adminId)) {
  var text = "✅ Your Referral Earning + Force Join template has been imported.\n\nBot: @" +
    String(Bot.getProperty("bot_username", "") || "your bot") +
    "\nTheme: " + String(Bot.getProperty("kap_theme", "green_premium")).replace(/_/g, " ") +
    "\n\nYour customer bot is now ready for setup. Add it as an administrator in your force-join channels, then run /setup.";
  if (/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(factory) && /^[A-Za-z0-9_-]{5,50}$/.test(requestId)) {
    Api.sendMessage({
      chat_id: adminId,
      text: text + "\n\nTap below to confirm the import in KAP Bot Factory.",
      reply_markup: {
        inline_keyboard: [[{
          text: "Confirm in KAP Bot Factory",
          url: "https://t.me/" + factory + "?start=ready_" + requestId
        }]]
      }
    });
  } else {
    Api.sendMessage({ chat_id: adminId, text: text });
  }
}
if (/^\\d+$/.test(adminId)) {
  Api.sendMessage({ chat_id: adminId, text: "Send /start to this customer bot now to open your menu and complete the first-time setup." });
}
