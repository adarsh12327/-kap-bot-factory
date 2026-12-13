/*CMD
  command: /create_type_referral
  help: Select Referral Earning Bot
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

User.setProperty("kap_create_pending_type", "referral_earning_force_join", "string");
User.setProperty("kap_create_pending_theme", "", "string");
User.setProperty("kap_create_selected_theme", "", "string");
User.setProperty("kap_create_pending_plan", "", "string");

var keyboard = [
  [{ title: "🟢 Green Premium", command: "/create_preview_green" }],
  [{ title: "🔵 Blue Modern", command: "/create_preview_blue" }],
  [{ title: "🟣 Purple Royal", command: "/create_preview_purple" }]
];

Bot.sendInlineKeyboard(
  keyboard,
  "🎨 *Choose Your Bot Theme*\\n\\nSelect a theme to preview, then apply it to continue."
);
