/*CMD
  command: /setminwithdraw
  help: Set minimum withdrawal
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var amount = Number(String(params || "").trim());
if (!Number.isFinite(amount) || amount < 1 || amount > 100000) return Bot.sendMessage("Use /setminwithdraw AMOUNT.");
Bot.setProperty("min_withdrawal", amount, "float");
Bot.sendMessage("✅ Minimum withdrawal set to ₹" + amount + ".");
