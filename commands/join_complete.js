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
  var reward = Number(Bot.getProperty("referral_reward", 1)) || 0;
  if (referrerId && referrerId !== myId && reward > 0 && !User.getProperty("kap_ref_rewarded")) {
    var refBalance = Libs.ResourcesLib.anotherUserRes("balance", referrerId);
    var refCount = Libs.ResourcesLib.anotherUserRes("referrals", referrerId);
    refBalance.add(reward);
    refCount.add(1);
    var historyKey = "ref_history_" + referrerId;
    var history = Bot.getProperty(historyKey, []);
    if (!Array.isArray(history)) history = [];
    history.push({ user_id: myId, name: user.first_name || "", rewarded_at: new Date().toISOString(), reward: reward });
    Bot.setProperty(historyKey, history, "json");
    User.setProperty("kap_ref_rewarded", true, "boolean");
    Api.sendMessage({
      chat_id: referrerId,
      text: "🎉 A new referral completed the required channel joins. ₹" + reward + " has been added to your wallet."
    });
  }
}
Bot.runCommand("/menu");
