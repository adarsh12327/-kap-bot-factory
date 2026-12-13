/*CMD
  command: /start
  help: Open KAP Bot Factory
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var firstName = user && user.first_name ? user.first_name : "there";
var userId = String(user.telegramid);
var isNewUser = User.getProperty("kap_registered") !== true;

// Register each user once.
if (isNewUser) {
  User.setProperty("kap_registered", true, "boolean");
  User.setProperty("kap_joined_at", new Date().toISOString(), "string");
  User.setProperty("kap_plan", "Free", "string");
  User.setProperty("created_bots_count", 0, "integer");

  // Optional referral format: /start ref_TELEGRAM_ID
  var startPayload = String(params || "").trim();
  if (startPayload.indexOf("ref_") === 0) {
    var referrerId = startPayload.substring(4);
    if (referrerId && referrerId !== userId && /^\d+$/.test(referrerId)) {
      User.setProperty("kap_referrer_id", referrerId, "string");
      var refKey = "kap_referrals_" + referrerId;
      var refCount = Number(Bot.getProperty(refKey, 0)) || 0;
      Bot.setProperty(refKey, refCount + 1, "integer");
    }
  }
}


var joinedAt = User.getProperty("kap_joined_at") || new Date().toISOString();
// Keep a bounded owner-visible directory; refresh profile data on each /start.
var registry = Bot.getProperty("kap_user_registry", []);
if (!Array.isArray(registry)) registry = [];
var registryIndex = -1;
for (var ri = 0; ri < registry.length; ri++) {
  if (String(registry[ri].user_id) === userId) { registryIndex = ri; break; }
}
var profile = {
  user_id: userId,
  first_name: String(user.first_name || "User").slice(0, 64),
  username: String(user.username || "").slice(0, 32),
  joined_at: joinedAt,
  last_seen_at: new Date().toISOString(),
  plan: String(User.getProperty("kap_plan", "Free") || "Free"),
  status: Bot.getProperty("kap_banned_" + userId, false) === true ? "Banned" : "Active"
};
if (registryIndex >= 0) registry[registryIndex] = profile;
else registry.push(profile);
if (registry.length > 5000) registry = registry.slice(registry.length - 5000);
Bot.setProperty("kap_user_registry", registry, "json");

if (Bot.getProperty("kap_banned_" + userId, false) === true && userId !== String(Bot.getProperty("owner_id", "") || "")) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted. Contact support if you believe this is a mistake.");
  return;
}

var keyboard = [
  [{ title: "🚀 Create New Bot", command: "/create" }],
  [{ title: "🤖 My Bots", command: "/mybots" }],
  [{ title: "📂 My Saved Setups", command: "/mysetups" }],
  [
    { title: "💎 Premium Plan", command: "/premium" },
    { title: "🎁 Daily Bonus", command: "/bonus" }
  ],
  [
    { title: "👥 Refer & Earn", command: "/refer" },
    { title: "📊 My Account", command: "/account" }
  ],
  [
    { title: "📚 How to Use", command: "/help" },
    { title: "💬 Support", command: "/support" }
  ]
];

var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (ownerId && userId === ownerId) {
  keyboard.push([{ title: "🛡️ Admin Panel", command: "/admin" }]);
}

Bot.sendInlineKeyboard(
  keyboard,
  "👋 *Welcome to KAP Bot Factory, " + firstName + "!*\n\n" +
  "🤖 Create and manage your own Telegram bots from one place.\n\n" +
  "🚀 Choose an option below to continue.\n" +
  "✨ One bot maker is planned for the first release."
);
