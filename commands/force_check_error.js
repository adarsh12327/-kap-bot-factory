/*CMD
  command: /force_check_error
  help: Handle force-join membership API errors
  need_reply: false
CMD*/
if (!options || !options.error) { return; }

var context = options.bb_options || {};
var channelId = String(context.channel_id || "unknown");
var errorText = String(options.error).slice(0, 300);
var adminId = String(Bot.getProperty("admin_id", "") || "");

if (/^\d+$/.test(adminId)) {
  Api.sendMessage({
    chat_id: adminId,
    text: "⚠️ Force-join verification failed.\nChannel: " + channelId +
      "\nCheck that the bot is an administrator in this channel and that the channel ID is correct.\nError: " + errorText
  });
}

Bot.sendInlineKeyboard(
  [[{ title: "🔄 Try Again", command: "/checkjoin" }]],
  "⚠️ We couldn't verify channel membership right now. Please try again in a moment. If the problem continues, contact the bot administrator."
);
