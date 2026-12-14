/*CMD
  command: /settheme
  help: Set the customer bot menu theme
  need_reply: false
CMD*/
if (String(user.telegramid) !== String(Bot.getProperty("admin_id", "") || "")) {
  Bot.sendMessage("⛔ Admin only.");
  return;
}
var theme = String(params || "").trim().toLowerCase();
var allowed = ["green_premium", "blue_modern", "purple_royal"];
if (allowed.indexOf(theme) < 0) {
  Bot.sendMessage("🎨 Choose a theme with one of these commands:\n/settheme green_premium\n/settheme blue_modern\n/settheme purple_royal");
  return;
}
Bot.setProperty("kap_theme", theme, "string");
Bot.sendMessage("✅ Theme applied: " + theme.replace(/_/g, " ") + "\nOpen /menu to view the updated menu.");
