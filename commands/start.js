/*CMD
  command: /start
  help: Start the referral bot
  need_reply: false
CMD*/
var uid = String(user.telegramid);
if (Bot.getProperty("ban_" + uid, false) === true) { Bot.sendMessage("⛔ Your access to this bot is restricted."); return; }

var payload = String(params || "").trim();
if (!User.getProperty("kap_ref_registered")) {
  User.setProperty("kap_ref_registered", true, "boolean");
  User.setProperty("kap_ref_joined", false, "boolean");
  User.setProperty("kap_ref_created_at", new Date().toISOString(), "string");
  var totalUsers = Number(Bot.getProperty("total_users", 0)) || 0;
  Bot.setProperty("total_users", totalUsers + 1, "integer");
  if (payload.indexOf("ref_") === 0) {
    var rid = payload.substring(4);
    if (/^\d+$/.test(rid) && rid !== uid) {
      User.setProperty("kap_referrer_id", rid, "string");
    }
  }
}

// Notify the Maker once that this installed customer bot has actually received /start.
if (Bot.getProperty("kap_factory_confirm_sent", false) !== true) {
  var adminId = String(Bot.getProperty("admin_id", "") || "");
  var factory = String(Bot.getProperty("kap_factory_username", "") || "").replace(/^@/, "");
  var requestId = String(Bot.getProperty("kap_factory_request_id", "") || "");
  if (/^\d+$/.test(adminId) && /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(factory) && /^[A-Za-z0-9_-]{5,50}$/.test(requestId)) {
    try {
      Api.sendMessage({
        chat_id: adminId,
        text: "✅ Your customer bot is responding.\n\nBot: @" + String(Bot.getProperty("bot_username", "") || "unknown") + "\nRequest: " + requestId + "\n\nThe customer template is already installed from the dedicated source bot.",
        reply_markup: {
          inline_keyboard: [[{
            text: "Confirm in KAP Bot Factory",
            url: "https://t.me/" + factory + "?start=ready_" + requestId
          }]]
        }
      });
      Bot.setProperty("kap_factory_confirm_sent", true, "boolean");
    } catch (error) {
      // Confirmation delivery must never block the customer's normal /start flow.
    }
  }
}

User.setProperty("kap_fj_index", 0, "integer");
Bot.sendMessage("👋 Welcome! Your bot is running. Checking required channel membership...");
Bot.runCommand("/force_check");
