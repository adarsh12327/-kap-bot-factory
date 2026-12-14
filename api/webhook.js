const API = "https://api.telegram.org";

function esc(s) {
  return String(s ?? "").replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
}
function md(s) { return String(s ?? "").replace(/([_*\[\]()~`>#+\-=|{}.!])/g, "\\$1"); }

async function redis(command) {
  const url = process.env.REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.REDIS_REST_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Redis is not configured");
  const r = await fetch(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(command)
  });
  if (!r.ok) throw new Error("Redis request failed");
  const data = await r.json();
  if (data.error) throw new Error("Redis operation failed");
  return data.result;
}
async function getJson(key, fallback) {
  const v = await redis(["GET", key]);
  if (v == null) return fallback;
  try { return JSON.parse(v); } catch { return fallback; }
}
async function setJson(key, value) { await redis(["SET", key, JSON.stringify(value)]); }
async function send(chatId, text, keyboard) {
  const body = { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true };
  if (keyboard) body.reply_markup = { inline_keyboard: keyboard };
  const r = await fetch(API + "/bot" + process.env.TELEGRAM_BOT_TOKEN + "/sendMessage", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error("Telegram send failed");
}
function kb(rows) {
  return rows.map(row => row.map(b => ({ text: b[0], callback_data: b[1] })));
}
const menu = kb([
  [["🚀 Create New Bot","/create"]],
  [["🤖 My Bots","/mybots"]],
  [["💎 Premium Plan","/premium"],["🎁 Daily Bonus","/bonus"]],
  [["👥 Refer & Earn","/refer"],["📊 My Account","/account"]],
  [["📚 How to Use","/help"],["💬 Support","/support"]]
]);
async function answerCallback(id) {
  await fetch(API + "/bot" + process.env.TELEGRAM_BOT_TOKEN + "/answerCallbackQuery", {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({callback_query_id:id})
  }).catch(()=>{});
}
async function processUpdate(update) {
  const msg = update.message || update.edited_message;
  const cb = update.callback_query;
  const chat = msg?.chat || cb?.message?.chat;
  const from = msg?.from || cb?.from;
  if (!chat || !from || chat.type !== "private") return;
  const chatId = chat.id;
  const userId = String(from.id);
  let raw = cb ? String(cb.data || "") : String(msg?.text || "").trim();
  if (cb) await answerCallback(cb.id);
  if (!raw) return;
  if (!raw.startsWith("/")) {
    await send(chatId, "⚠️ Token submission is not enabled yet. Do not send a BotFather token.");
    return;
  }
  const [command, ...parts] = raw.split(/\s+/);
  const cmd = command.split("@")[0].toLowerCase();
  const arg = parts.join(" ").trim();
  const owner = String(process.env.KAP_OWNER_ID || "");
  const botUsername = String(process.env.TELEGRAM_MAKER_BOT_USERNAME || "").replace(/^@/,"");
  const key = "kap:user:" + userId;
  let u = await getJson(key, null);
  if (!u) u = { id:userId, first_name:from.first_name || "User", username:from.username || "", plan:"Free", points:0, createdBots:[], joinedAt:new Date().toISOString(), banned:false, referrals:0, state:{} };
  u.first_name = from.first_name || u.first_name;
  u.username = from.username || u.username;
  await redis(["SADD","kap:users",userId]);
  const cfg = await getJson("kap:config", { dailyBonus:0, referralReward:0, premiumText:"", supportUsername:"", creationEnabled:false, totalCreated:0 });
  const save = async () => setJson(key,u);
  if (u.banned && userId !== owner && !["/start","/help"].includes(cmd)) { await send(chatId,"⛔ Your access has been restricted."); await save(); return; }

  if (cmd === "/start") {
    const payload = arg;
    if (!u.registered) {
      u.registered = true;
      if (payload.startsWith("ref_")) {
        const ref = payload.slice(4);
        if (/^\d+$/.test(ref) && ref !== userId) {
          const first = await redis(["SET","kap:refused:"+userId,ref,"NX"]);
          if (first === "OK") {
            const refUser = await getJson("kap:user:"+ref,null);
            if (refUser) { refUser.referrals=(refUser.referrals||0)+1; if(cfg.referralReward>0) refUser.points=(refUser.points||0)+Number(cfg.referralReward); await setJson("kap:user:"+ref,refUser); }
          }
        }
      }
    }
    await save();
    await send(chatId,"👋 <b>Welcome to KAP Bot Factory, "+esc(u.first_name)+"!</b>\n\n🤖 Choose a bot type, select its theme and plan, then continue to the connection step.",menu); return;
  }
  if (cmd === "/create") {
    u.state={type:"",theme:"",plan:""};
    await save();
    await send(chatId,"🚀 <b>Create New Bot</b>\n\nChoose the customer bot template.",kb([[["🤖 Referral Earning + Force Join","/create_type_referral"]],[["❌ Cancel","/create_cancel"]]])); return;
  }
  if (cmd === "/create_type_referral") {
    u.state={type:"referral_earning_force_join",theme:"",plan:""}; await save();
    await send(chatId,"🎨 <b>Choose Your Bot Theme</b>",kb([[["🟢 Green Premium","/create_preview_green"]],[["🔵 Blue Modern","/create_preview_blue"]],[["🟣 Purple Royal","/create_preview_purple"]],[["❌ Cancel","/create_cancel"]]])); return;
  }
  const themes = {
    "/create_preview_green": ["green_premium","🟢 <b>GREEN PREMIUM THEME</b>\n\n✨ Welcome to your earning bot!\n💰 Balance: ₹0.00\n👥 Referrals: 0", "💰 Balance","👥 Refer & Earn","🎁 Bonus","💸 Withdraw","🏦 Add UPI"],
    "/create_preview_blue": ["blue_modern","🔵 <b>BLUE MODERN THEME</b>\n\n⚡ Your earning dashboard\nAvailable balance: ₹0.00\nTotal referrals: 0", "💠 MY BALANCE","👥 REFER & EARN","🎁 DAILY BONUS","💸 WITHDRAW MONEY","🏦 ADD UPI ACCOUNT"],
    "/create_preview_purple": ["purple_royal","🟣 <b>PURPLE ROYAL THEME</b>\n\n👑 Welcome to Royal Rewards\nWallet balance: ₹0.00\nInvited friends: 0", "👑 MY WALLET","🤝 INVITE FRIENDS","🎁 CLAIM BONUS","💎 REQUEST WITHDRAWAL","🏦 PAYMENT / UPI"]
  };
  if (themes[cmd]) {
    if (u.state.type !== "referral_earning_force_join") { await send(chatId,"⚠️ Start with /create first."); return; }
    const t=themes[cmd]; u.state.theme=t[0]; await save();
    await send(chatId,t[1],kb([[ [t[2],"/preview_demo"],[t[3],"/preview_demo"] ],[[t[4],"/preview_demo"],[t[5],"/preview_demo"]],[[t[6],"/preview_demo"]],[["✅ Apply Theme","/create_apply_theme"]]])); return;
  }
  if (cmd === "/preview_demo") { await send(chatId,"👀 This is a theme preview only. Use Apply Theme to continue."); return; }
  if (cmd === "/create_apply_theme") {
    if (u.state.type!=="referral_earning_force_join" || !["green_premium","blue_modern","purple_royal"].includes(u.state.theme)) { await send(chatId,"⚠️ Select a bot type and preview a theme first."); return; }
    await save(); await send(chatId,"✅ <b>Theme Applied</b>\n\nSelected theme: "+esc(u.state.theme.replace(/_/g," "))+"\n\nChoose your plan.",kb([[["🆓 Continue with Free Plan","/create_plan_free"]],[["💎 Continue with Premium","/create_plan_premium"]],[["❌ Cancel","/create_cancel"]]])); return;
  }
  if (cmd === "/create_plan_free" || cmd === "/create_plan_premium") {
    if (u.state.type!=="referral_earning_force_join" || !u.state.theme) { await send(chatId,"⚠️ Select a bot type and apply a theme first."); return; }
    if (cmd==="/create_plan_premium" && String(u.plan).toLowerCase()!=="premium") { await send(chatId,"💎 Your account does not have an active Premium plan. Check /premium or continue with Free."); return; }
    u.state.plan=cmd==="/create_plan_free"?"Free":"Premium"; await save();
    await send(chatId,"<b>"+u.state.plan+" Plan Selected</b>\n\nBot type: Referral Earning + Force Join\nTheme: "+esc(u.state.theme.replace(/_/g," "))+"\n\n🔐 Token connection is not active yet. Do not send a BotFather token.",kb([[["🔐 Check Setup Status","/create_token_info"]],[["❌ Cancel","/create_cancel"]]])); return;
  }
  if (cmd === "/create_token_info") { await send(chatId,"🔐 <b>Token setup status</b>\n\nToken intake is disabled until secure handoff, durable storage, and customer deployment tests are complete. Do not send a token."); return; }
  if (cmd === "/create_cancel") { u.state={}; await save(); await send(chatId,"🗑️ Setup cancelled. Start again with /create."); return; }
  if (cmd === "/mybots") {
    const list=Array.isArray(u.createdBots)?u.createdBots:[];
    await send(chatId,list.length?"🤖 <b>My Bots</b>\n\n"+list.map((b,i)=>(i+1)+". @"+esc(b.username||"unknown")+" — "+esc(b.status||"Unknown")).join("\n"):"🤖 <b>My Bots</b>\n\nNo deployed customer bots yet."); return;
  }
  if (cmd === "/account") { await send(chatId,"📊 <b>My Account</b>\n\n🆔 User ID: <code>"+userId+"</code>\n👤 Name: "+esc(u.first_name)+"\n💎 Plan: "+esc(u.plan)+"\n🤖 Created Bots: "+(u.createdBots||[]).length+"\n👥 Referrals: "+(u.referrals||0)+"\n⭐ Bonus Points: "+(u.points||0)); return; }
  if (cmd === "/bonus") {
    const reward=Number(cfg.dailyBonus)||0;
    if(reward<=0){await send(chatId,"🎁 Daily bonus is currently disabled.");return;}
    const date=new Date(Date.now()+330*60000).toISOString().slice(0,10);
    const claim=await redis(["SET","kap:bonus:"+userId+":"+date,"1","NX"]);
    if(claim!=="OK"){await send(chatId,"⏳ You have already claimed today's bonus.");return;}
    u.points=(Number(u.points)||0)+reward; await save(); await send(chatId,"🎉 <b>Daily Bonus Claimed!</b>\n\n⭐ Added Points: "+reward+"\n💰 Total Points: "+u.points); return;
  }
  if (cmd === "/refer") {
    if(!botUsername){await send(chatId,"Referral link is not configured yet.");return;}
    await send(chatId,"👥 <b>Refer & Earn</b>\n\n🔗 Your referral link:\nhttps://t.me/"+esc(botUsername)+"?start=ref_"+userId+"\n\n👤 Successful referrals: "+(u.referrals||0)+"\n⭐ Reward: "+(cfg.referralReward||0)+" points"); return;
  }
  if (cmd === "/premium") { await send(chatId,"💎 <b>Premium Plan</b>\n\n"+(cfg.premiumText?esc(cfg.premiumText):"The Free plan is currently available. Premium details have not been configured.")); return; }
  if (cmd === "/help") { await send(chatId,"📚 <b>How to Use KAP Bot Factory</b>\n\n1. Open Create New Bot.\n2. Choose template, theme and plan.\n3. Token connection will be enabled after secure deployment testing.\n\nNever share BotFather tokens publicly."); return; }
  if (cmd === "/support") { await send(chatId,cfg.supportUsername?"💬 Contact support: @"+esc(cfg.supportUsername.replace(/^@/,"")):"💬 Support contact has not been configured yet."); return; }
  if (cmd.startsWith("/admin")) {
    if (!owner || userId!==owner) { await send(chatId,"⛔ Access denied."); return; }
    if(cmd==="/admin" || cmd==="/admin_stats") {
      const ids=await redis(["SMEMBERS","kap:users"]);
      await send(chatId,"🛡️ <b>KAP Bot Factory Admin</b>\n\n👥 Total users: "+ids.length+"\n🤖 Created bots: "+(cfg.totalCreated||0)+"\n🎁 Daily bonus: "+(cfg.dailyBonus||0)+"\n👥 Referral reward: "+(cfg.referralReward||0),kb([[["👥 User Management","/admin_users"]],[["⚙️ Settings Help","/admin_settings"]]])); return;
    }
    if(cmd==="/admin_settings") {
      const m=arg.match(/^(bonus|referral|support|premium|creation)\\s+([\\s\\S]+)$/i);
      if(!m){await send(chatId,"⚙️ <b>Admin Settings</b>\\n\\n/admin_settings bonus 5\\n/admin_settings referral 2\\n/admin_settings support username\\n/admin_settings premium Your text\\n/admin_settings creation on|off");return;}
      const k=m[1].toLowerCase(),v=m[2];
      if(k==="bonus")cfg.dailyBonus=Math.max(0,Number(v)||0);
      else if(k==="referral")cfg.referralReward=Math.max(0,Number(v)||0);
      else if(k==="support")cfg.supportUsername=v.replace(/^@/,"");
      else if(k==="premium")cfg.premiumText=v;
      else cfg.creationEnabled=v.toLowerCase()==="on";
      await setJson("kap:config",cfg); await send(chatId,"✅ Setting updated."); return;
    }
    if(cmd==="/admin_users") {
      const ids=await redis(["SMEMBERS","kap:users"]); const rows=[];
      for(const id of ids.slice(0,10)){const x=await getJson("kap:user:"+id,{});rows.push([{text:(x.banned?"⛔ ":"🟢 ")+(x.first_name||"User")+" · "+id,callback_data:"/admin_user "+id}]);}
      await send(chatId,"👥 <b>User Management</b>\nTracked users: "+ids.length,rows); return;
    }
    if(cmd==="/admin_user") { const target=arg; const x=await getJson("kap:user:"+target,null); if(!x){await send(chatId,"User not found.");return;} await send(chatId,"👤 <b>User Profile</b>\n"+esc(x.first_name)+"\nID: <code>"+target+"</code>\nPlan: "+esc(x.plan)+"\nStatus: "+(x.banned?"Banned":"Active"),kb([[[(x.banned?"♻️ Unban":"⛔ Ban")+" User","/admin_toggle_ban "+target]]));return; }
    if(cmd==="/admin_toggle_ban") { const target=arg; if(!/^\d{5,20}$/.test(target)||target===owner){await send(chatId,"Invalid target.");return;} const x=await getJson("kap:user:"+target,null); if(!x){await send(chatId,"User not found.");return;} x.banned=!x.banned; await setJson("kap:user:"+target,x); await send(chatId,x.banned?"⛔ User restricted.":"♻️ User access restored.");return; }
    if(cmd==="/admin_settings") return;
    const m=arg.match(/^(bonus|referral|support|premium|creation)\s+([\s\S]+)$/i);
    if(m){const k=m[1].toLowerCase(),v=m[2]; if(k==="bonus")cfg.dailyBonus=Math.max(0,Number(v)||0); else if(k==="referral")cfg.referralReward=Math.max(0,Number(v)||0); else if(k==="support")cfg.supportUsername=v.replace(/^@/,""); else if(k==="premium")cfg.premiumText=v; else cfg.creationEnabled=v.toLowerCase()==="on"; await setJson("kap:config",cfg); await send(chatId,"✅ Setting updated.");return;}
    await send(chatId,"Unknown admin command."); return;
  }
  await save();
  await send(chatId,"I didn't recognize that command. Use /start to open the menu.");
}

export default async function handler(req,res) {
  if (req.method !== "POST") return res.status(405).json({ok:false});
  const expected=process.env.TELEGRAM_WEBHOOK_SECRET;
  const supplied=req.headers["x-telegram-bot-api-secret-token"];
  if (!expected || supplied !== expected) return res.status(401).json({ok:false});
  try {
    await processUpdate(req.body || {});
    return res.status(200).json({ok:true});
  } catch (e) {
    // Never log request bodies, tokens, or Telegram payloads.
    console.error("webhook_processing_error", String(e && e.message || "unknown").slice(0,120));
    return res.status(200).json({ok:true});
  }
}
