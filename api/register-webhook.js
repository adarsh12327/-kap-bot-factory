export default async function handler(req,res) {
  if (req.method !== "POST") return res.status(405).json({ok:false});
  const secret=process.env.WEBHOOK_SETUP_SECRET;
  const auth=String(req.headers.authorization||"");
  if (!secret || auth !== "Bearer "+secret) return res.status(401).json({ok:false});
  const token=process.env.TELEGRAM_BOT_TOKEN;
  const webhookSecret=process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!token || !webhookSecret) return res.status(503).json({ok:false,message:"Telegram environment is incomplete"});
  const host=String(req.headers.host||"");
  if (!host || !/^[a-z0-9.-]+$/i.test(host)) return res.status(400).json({ok:false});
  const url="https://"+host+"/api/webhook";
  const r=await fetch("https://api.telegram.org/bot"+token+"/setWebhook",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({url,secret_token:webhookSecret,allowed_updates:["message","callback_query"],drop_pending_updates:true})
  });
  const data=await r.json().catch(()=>({ok:false}));
  if (!r.ok || !data.ok) return res.status(502).json({ok:false,message:"Telegram rejected webhook registration"});
  return res.status(200).json({ok:true,webhook:"registered",url});
}
