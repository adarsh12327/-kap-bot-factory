/*CMD
  command: /setreward
  help: Set reward per verified referral
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) return Bot.sendMessage("⛔ Admin only.");
var amount = Number(String(params || "").trim());
if (!Number.isFinite(amount) || amount < 0 || amount > 10000) return Bot.sendMessage("Use /setreward AMOUNT (0 to 10000).");
Bot.setProperty("referral_reward", amount, "float");
Bot.sendMessage("✅ Referral reward set to ₹" + amount + ".");
