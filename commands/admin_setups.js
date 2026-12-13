/*CMD
  command: /admin_setups
  help: Review recent saved setup drafts
  need_reply: false
  auto_retry_time:
  answer:
  keyboard:
  aliases:
CMD*/

var ownerId = String(Bot.getProperty("owner_id", "") || "");
if (!ownerId || String(user.telegramid) !== ownerId) {
  Bot.sendMessage("⛔ Access denied.");
  return;
}

var registry = Bot.getProperty("kap_setup_registry", []);
if (!Array.isArray(registry) || registry.length === 0) {
  Bot.sendMessage("📂 *Saved Setup Overview*\n\nNo setup drafts have been recorded in the owner registry yet. New saved setups will appear here.");
  return;
}

var total = registry.length;
var freeCount = 0;
var premiumCount = 0;
var recent = registry.slice(Math.max(0, total - 15)).reverse();
var output = "📂 *Saved Setup Overview*\n\n";
output += "Tracked drafts: " + total + (total >= 1000 ? " (registry cap reached)" : "") + "\n";
for (var i = 0; i < registry.length; i++) {
  if (String(registry[i].plan).toLowerCase() === "premium") premiumCount++;
  else freeCount++;
}
output += "Free: " + freeCount + " | Premium: " + premiumCount + "\n\n";
output += "*Latest " + recent.length + " saved setups*\n";
for (var j = 0; j < recent.length; j++) {
  var item = recent[j] || {};
  output += "\n• *" + (item.id || "Unknown ID") + "*";
  output += "\n  User ID: " + (item.user_id || "Unavailable");
  output += "\n  Theme: " + (item.theme || "Not set");
  output += "\n  Plan: " + (item.plan || "Not set");
  output += "\n  Status: " + (item.status || "Prepared") + "\n";
}
output += "\nℹ️ This is an overview of saved drafts, not live deployed bots.";
Bot.sendMessage(output);
