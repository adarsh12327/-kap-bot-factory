/*CMD
  command: /join_complete
  help: Complete first verified join
  need_reply: false
CMD*/
if (User.getProperty("kap_join_check_passed") !== true) {
  Bot.sendMessage("⛔ Membership verification is required. Use /checkjoin.");
  return;
}
User.setProperty("kap_join_check_passed", false, "boolean");
if (!User.getProperty("kap_ref_joined")) {
  User.setProperty("kap_ref_joined", true, "boolean");
  var referrerId = String(User.getProperty("kap_referrer_id", "") || "");
  var myId = String(user.telegramid);
  if (referrerId && /^\d+$/.test(referrerId) && referrerId !== myId && !User.getProperty("kap_ref_rewarded")) {
    var refCount = Libs.ResourcesLib.anotherUserRes("referrals", referrerId);
    refCount.add(1);
    var reward = Number(Bot.getProperty("referral_reward", 1));
    if (!Number.isFinite(reward) || reward < 0 || reward > 10000) reward = 1;
    var paidReward = Bot.getProperty("ban_" + referrerId, false) === true ? 0 : reward;
    if (paidReward > 0) {
      Libs.ResourcesLib.anotherUserRes("balance", referrerId).add(paidReward);
    }
    var historyKey = "ref_history_" + referrerId;
    var history = Bot.getProperty(historyKey, []);
    if (!Array.isArray(history)) history = [];
    history.push({
      user_id: myId,
      name: String(user.first_name || "Telegram user").slice(0, 64),
      rewarded_at: new Date().toISOString(),
      reward: paidReward
    });
    if (history.length > 1000) history = history.slice(history.length - 1000);
    Bot.setProperty(historyKey, history, "json");
    User.setProperty("kap_ref_rewarded", true, "boolean");
    try {
      Api.sendMessage({
        chat_id: referrerId,
        text: paidReward > 0
          ? "🎉 A new referral completed the required channel joins. ₹" + paidReward + " has been added to your wallet."
          : "✅ A new referral completed the required channel joins. No wallet reward was issued for this referral."
      });
    } catch (error) {
      // A notification failure must not undo a verified referral reward.
    }
  }
}
Bot.runCommand("/menu");
