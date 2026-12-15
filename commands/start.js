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
User.setProperty("kap_fj_index", 0, "integer");
Bot.sendMessage("👋 Welcome! Your bot is running. Checking required channel membership...");
Bot.runCommand("/force_check");
