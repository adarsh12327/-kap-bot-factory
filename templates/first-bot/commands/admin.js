/*CMD
  command: /admin
  help: Open administrator panel
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) {
  Bot.sendMessage("⛔ Admin access denied.");
  return;
}
Bot.sendInlineKeyboard([
  [{ title: "📊 Statistics", command: "/stats" }],
  [{ title: "🎨 Set Menu Theme", command: "/settheme" }],
  [{ title: "➕ Add Force Join Channel", command: "/addchannel" }, { title: "📋 Channels", command: "/channels" }],
  [{ title: "➖ Remove Channel", command: "/removechannel" }],
  [{ title: "💵 Set Referral Reward", command: "/setreward" }, { title: "🎁 Set Daily Bonus", command: "/setbonus" }],
  [{ title: "📤 Set Min Withdrawal", command: "/setminwithdraw" }],
  [{ title: "✅ Approve Withdrawal", command: "/approve" }, { title: "❌ Reject Withdrawal", command: "/reject" }],
  [{ title: "📢 Broadcast", command: "/broadcast" }, { title: "🏠 Main Menu", command: "/menu" }]
], "🛡 *Admin Panel*\nUse the commands shown by each option.");
