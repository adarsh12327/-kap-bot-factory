/*CMD
  command: /admin_settings
  help: View or update factory settings
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (!ownerId || String(user.telegramid) !== ownerId) {
  Bot.sendMessage("⛔ Access denied.");
  return;
}

var input = String(params || "").trim();
if (!input) {
  Bot.sendMessage(
    "⚙️ *Admin Settings*\n\n" +
    "Set values using these commands:\n\n" +
    "• `/admin_settings bonus 5` — daily points\n" +
    "• `/admin_settings referral 2` — referral reward setting\n" +
    "• `/admin_settings username KAPBotName` — main bot username (without @)\n" +
    "• `/admin_settings support KAPSupport` — support username (without @)\n" +
    "• `/admin_settings premium Your plan details` — premium text\n" +
    "• `/admin_settings creation on` or `off` — creation status\n\n" +
    "Deployment is connected to the native BB install flow. A customer bot can be requested only after the separate template source ID and BB account settings are configured. Use /bb_setup to check readiness. Token messages are deleted when received; never share tokens outside the Maker bot."
  );
  return;
}

var parts = input.split(/\s+/);
var key = String(parts.shift() || "").toLowerCase();
var value = parts.join(" ").trim();

if (key === "bonus" || key === "referral") {
  var amount = Number(value);
  if (!value || !isFinite(amount) || amount < 0 || amount > 1000000) {
    Bot.sendMessage("❌ Enter a valid non-negative points amount.");
    return;
  }
  if (key === "bonus") {
    Bot.setProperty("daily_bonus_amount", amount, "float");
    Bot.sendMessage("✅ Daily bonus set to " + amount + " points.");
  } else {
    Bot.setProperty("referral_reward", amount, "float");
    Bot.sendMessage("✅ Referral reward set to " + amount + " points. New valid referrals will receive this reward.");
  }
  return;
}

if (key === "username" || key === "support") {
  value = value.replace(/^@/, "");
  if (!/^[A-Za-z0-9_]{5,32}$/.test(value)) {
    Bot.sendMessage("❌ Enter a valid Telegram username without @.");
    return;
  }
  if (key === "username") Bot.setProperty("bot_username", value, "string");
  else Bot.setProperty("support_username", value, "string");
  Bot.sendMessage("✅ " + (key === "username" ? "Main bot username" : "Support username") + " saved.");
  return;
}

if (key === "premium") {
  if (!value) {
    Bot.sendMessage("❌ Add the premium plan text after the command.");
    return;
  }
  Bot.setProperty("premium_plan_text", value, "text");
  Bot.sendMessage("✅ Premium plan text updated.");
  return;
}

if (key === "creation") {
  var setting = value.toLowerCase();
  if (setting !== "on" && setting !== "off") {
    Bot.sendMessage("Use: /admin_settings creation on OR /admin_settings creation off");
    return;
  }
  // Creation is checked by the wizard and token handler before a deployment request can proceed.
  Bot.setProperty("creation_enabled", setting === "on", "boolean");
  Bot.sendMessage(
    setting === "on"
      ? "✅ New bot creation is enabled. Deployment still requires a valid template source and complete /bb_setup configuration."
      : "✅ Bot creation has been switched OFF."
  );
  return;
}

Bot.sendMessage("❌ Unknown setting. Send /admin_settings to view the command guide.");
