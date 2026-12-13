/*CMD
  command: /force_check_result
  help: Internal force-join result handler
  need_reply: false
CMD*/
var status = options && options.result ? options.result.status : "left";
if (status === "member" || status === "administrator" || status === "creator" ||
    (status === "restricted" && options.result.is_member === true)) {
  var idx = Number(User.getProperty("kap_fj_index", 0)) || 0;
  User.setProperty("kap_fj_index", idx + 1, "integer");
  Bot.runCommand("/force_check");
  return;
}
var channels = Bot.getProperty("force_channels", []);
var keyboard = [];
if (Array.isArray(channels)) {
  for (var i = 0; i < channels.length; i++) {
    if (channels[i] && channels[i].url) {
      keyboard.push([{ title: "📢 Join " + (channels[i].title || ("Channel " + (i + 1))), url: channels[i].url }]);
    }
  }
}
keyboard.push([{ title: "✅ I Have Joined — Check", command: "/checkjoin" }]);
Bot.sendInlineKeyboard(keyboard, "🔒 *Join Required Channels*\n\nPlease join every channel below, then tap the check button. You must remain a member to use this bot.");
