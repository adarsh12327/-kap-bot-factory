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
var startPayload = String(params || "").trim();

if (isNewUser) {
  User.setProperty("kap_registered", true, "boolean");
  User.setProperty("kap_joined_at", new Date().toISOString(), "string");
  User.setProperty("kap_plan", "Free", "string");
  User.setProperty("created_bots_count", 0, "integer");
  if (startPayload.indexOf("ref_") === 0) {
    var referrerId = startPayload.substring(4);
    if (referrerId && referrerId !== userId && /^\d+$/.test(referrerId)) {
      User.setProperty("kap_referrer_id", referrerId, "string");
      var referrerIsBanned = Bot.getProperty("kap_banned_" + referrerId, false) === true;
      if (!referrerIsBanned) {
        var refKey = "kap_referrals_" + referrerId;
        var refCount = Number(Bot.getProperty(refKey, 0)) || 0;
        Bot.setProperty(refKey, refCount + 1, "integer");
        var reward = Number(Bot.getProperty("referral_reward", 0)) || 0;
        if (reward > 0) {
          var pointsKey = "kap_referral_points_" + referrerId;
          var earned = Number(Bot.getProperty(pointsKey, 0)) || 0;
          Bot.setProperty(pointsKey, earned + reward, "float");
          var totalKey = "kap_referral_points_earned_" + referrerId;
          var totalEarned = Number(Bot.getProperty(totalKey, 0)) || 0;
          Bot.setProperty(totalKey, totalEarned + reward, "float");
        }
      }
    }
  }
}
if (startPayload.indexOf("delete_done_") === 0) {
  var deletedRequestId = startPayload.substring(12);
  var deleteList = User.getProperty("kap_created_bots", []);
  if (!Array.isArray(deleteList)) deleteList = [];
  var deleteKept = [];
  var deleteFound = false;
  for (var di = 0; di < deleteList.length; di++) {
    if (String(deleteList[di].request_id || "") === deletedRequestId) deleteFound = true;
    else deleteKept.push(deleteList[di]);
  }
  if (deleteFound && /^KAP[0-9A-Z_]{8,40}$/.test(deletedRequestId)) {
    User.setProperty("kap_created_bots", deleteKept, "json");
    User.setProperty("created_bots_count", deleteKept.length, "integer");
    User.setProperty("kap_customer_deploy_status", "bot_deleted", "string");
    Bot.sendMessage("✅ *Deletion confirmed*\n\nThe selected customer bot was deleted from Bots.Business and its My Bots record has been removed.\n\nUse /mybots to view your remaining bots.");
  } else {
    Bot.sendMessage("⚠️ No matching deletion record was found. Your other bot records were not changed.");
  }
}
if (startPayload.indexOf("ready_") === 0) {
  var readyId = startPayload.substring(6);
  var created = User.getProperty("kap_created_bots", []);
  if (Array.isArray(created)) {
    var matched = false;
    for (var ci = 0; ci < created.length; ci++) {
      if (String(created[ci].request_id || "") === readyId) {
        created[ci].status = "bot_started";
        created[ci].template_imported_at = new Date().toISOString();
        matched = true;
        break;
      }
    }
    if (matched) {
      User.setProperty("kap_created_bots", created, "json");
      User.setProperty("kap_customer_deploy_status", "bot_started", "string");
      Bot.sendMessage("✅ Customer bot responded to /start for request " + readyId + ". Use /mybots to open your bot.");
    }
  }
}
var joinedAt = User.getProperty("kap_joined_at");
if (!joinedAt) {
  joinedAt = new Date().toISOString();
  User.setProperty("kap_joined_at", joinedAt, "string");
}
var registry = Bot.getProperty("kap_user_registry", []);
if (!Array.isArray(registry)) registry = [];
var index = -1;
for (var i = 0; i < registry.length; i++) {
  if (String(registry[i].user_id) === userId) { index = i; break; }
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
if (index >= 0) registry[index] = profile;
else registry.push(profile);
if (registry.length > 5000) registry = registry.slice(registry.length - 5000);
Bot.setProperty("kap_user_registry", registry, "json");
if (Bot.getProperty("kap_banned_" + userId, false) === true && userId !== String(Bot.getProperty("owner_id", "") || "")) {
  Bot.sendMessage("⛔ Your access to KAP Bot Factory has been restricted.");
  return;
}
var keyboard = [
  [{ title: "🚀 Create New Bot", command: "/create" }],
  [{ title: "🤖 My Bots", command: "/mybots" }],
  [{ title: "💎 Premium Plan", command: "/premium" }, { title: "🎁 Daily Bonus", command: "/bonus" }],
  [{ title: "👥 Refer & Earn", command: "/refer" }, { title: "📊 My Account", command: "/account" }],
  [{ title: "📚 How to Use", command: "/help" }, { title: "💬 Support", command: "/support" }]
];
var makerOwner = String(Bot.getProperty("owner_id", "") || "");
if (makerOwner && userId === makerOwner) keyboard.push([{ title: "🛡️ Admin Panel", command: "/admin" }, { title: "⚙️ BB Setup", command: "/bb_setup" }]);
Bot.sendInlineKeyboard(keyboard,
  "👋 *Welcome to KAP Bot Factory, " + firstName + "!*\n\n" +
  "🤖 Choose a bot type, select its theme and plan, then connect your BotFather bot.\n\n" +
  "🚀 Select an option below to continue.");
