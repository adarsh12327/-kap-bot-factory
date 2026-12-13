/*CMD
  command: /checkjoin
  help: Recheck required channel membership
  need_reply: false
CMD*/
User.setProperty("kap_fj_index", 0, "integer");
Bot.runCommand("/force_check");
