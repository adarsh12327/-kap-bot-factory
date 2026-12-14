/*CMD
  command: /setbonus
  help: Set daily bonus amount
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) {
  Bot.sendMessage("⛔ Admin only.");
  return;
}
var amount = Number(String(params || "").trim());
if (!Number.isFinite(amount) || amount < 0 || amount > 10000) {
  Bot.sendMessage("Use /setbonus AMOUNT (0 to 10000).");
  return;
}
Bot.setProperty("daily_bonus", amount, "float");
Bot.sendMessage("✅ Daily bonus set to ₹" + amount + ".");
