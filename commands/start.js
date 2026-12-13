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
