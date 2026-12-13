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

var keyboard = [
  [{ title: "🚀 Create New Bot", command: "/create" }],
  [{ title: "🤖 My Bots", command: "/mybots" }],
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

Bot.sendInlineKeyboard(
  keyboard,
  "👋 *Welcome to KAP Bot Factory, " + firstName + "!*\n\n" +
  "🤖 Create and manage your own Telegram bots from one place.\n\n" +
  "🚀 Start by selecting *Create New Bot*.\n" +
  "✨ More bot makers will be added in future updates."
);
