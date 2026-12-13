/*CMD
  command: /create_save_setup
  help: Save the prepared bot setup to your account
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


var botType = User.getProperty("kap_create_pending_type", "");
var theme = User.getProperty("kap_create_selected_theme", "");
var plan = User.getProperty("kap_create_pending_plan", "");

var themeNames = {
  green_premium: "Green Premium",
  blue_modern: "Blue Modern",
  purple_royal: "Purple Royal"
};

if (botType !== "referral_earning_force_join" || !themeNames[theme] || (plan !== "Free" && plan !== "Premium")) {
  Bot.sendMessage("⚠️ Setup details are incomplete. Please complete /create first.");
  return;
}

if (User.getProperty("kap_current_setup_saved") === true) {
  Bot.sendMessage("ℹ️ This setup has already been saved. Use /mysetups to view your saved configurations.");
  return;
}

var saved = User.getProperty("kap_saved_setups", []);
if (!Array.isArray(saved)) saved = [];

var setupId = "KAP-" + String(Date.now());
var entry = {
  id: setupId,
  bot_type: "referral_earning_force_join",
  theme: theme,
  theme_name: themeNames[theme],
  plan: plan,
  status: "Prepared",
  created_at: new Date().toISOString()
};

saved.push(entry);
if (saved.length > 10) saved = saved.slice(saved.length - 10);

User.setProperty("kap_saved_setups", saved, "json");

// Keep a capped owner-visible index of saved setup drafts.
var registry = Bot.getProperty("kap_setup_registry", []);
if (!Array.isArray(registry)) registry = [];
registry.push({ id: setupId, user_id: String(user.telegramid), theme: themeNames[theme], plan: plan, status: "Prepared", created_at: entry.created_at });
if (registry.length > 1000) registry = registry.slice(registry.length - 1000);
Bot.setProperty("kap_setup_registry", registry, "json");
User.setProperty("kap_current_setup_saved", true, "boolean");

var keyboard = [
  [{ title: "📂 View Saved Setups", command: "/mysetups" }],
  [{ title: "🔄 Create Another Setup", command: "/create" }]
];

Bot.sendInlineKeyboard(
  keyboard,
  "✅ *Setup Saved Successfully*\n\n" +
  "Setup ID: `" + setupId + "`\n" +
  "Theme: " + themeNames[theme] + "\n" +
  "Plan: " + plan + "\n" +
  "Status: Prepared\n\n" +
  "This is a saved configuration only. No Telegram bot has been created or deployed."
);
