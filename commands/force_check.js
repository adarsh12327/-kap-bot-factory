/*CMD
  command: /force_check
  help: Internal force-join checker
  need_reply: false
CMD*/
var channels = Bot.getProperty("force_channels", []);
var idx = Number(User.getProperty("kap_fj_index", 0)) || 0;

if (!Array.isArray(channels) || channels.length === 0 || idx >= channels.length) {
  User.setProperty("kap_join_check_passed", true, "boolean");
  Bot.runCommand("/join_complete");
  return;
}

var channel = channels[idx];
if (!channel || !channel.chat_id) {
  User.setProperty("kap_fj_index", idx + 1, "integer");
  Bot.runCommand("/force_check");
  return;
}

Api.getChatMember({
  chat_id: channel.chat_id,
  user_id: user.telegramid,
  on_result: "/force_check_result",
  on_error: "/force_check_error",
  bb_options: {
    channel_id: String(channel.chat_id),
    channel_index: idx + 1
  }
});
