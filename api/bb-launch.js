function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
function parseRequestTime(requestId) {
  const match = /^KAP([0-9A-Z]+)(?:_[0-9A-Z]+)?$/.exec(requestId);
  if (!match) return null;
  const value = parseInt(match[1], 36);
  const now = Date.now();
  if (!Number.isFinite(value) || value < now - 60 * 60 * 1000 || value > now + 2 * 60 * 1000) return null;
  return value;
}
function rowsFrom(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.bots)) return data.bots;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}
function telegramIdFromToken(value) {
  const token = String(value || "");
  const match = /^(\\d{5,15}):[A-Za-z0-9_-]{20,}$/.exec(token);
  return match ? match[1] : "";
}
async function bbFetch(path, method = "GET", body) {
  const url = new URL("https://api.bots.business/v2" + path);
  url.searchParams.set("api_key", process.env.BB_API_KEY);
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); } catch { data = {}; }
  if (!response.ok) {
    const error = new Error("Bots.Business API returned HTTP " + response.status);
    error.status = response.status;
    error.code = String(data?.error_code || data?.code || data?.status || "");
    throw error;
  }
  return data;
}
async function findMatchingBots(requestTime, telegramBotId) {
  // The documented GET /bots response includes each bot's Telegram token.
  // Match by BotFather ID without exposing or logging the token itself.
  const bots = rowsFrom(await bbFetch("/bots"));
  const sameTelegramBot = bots.filter(bot => telegramIdFromToken(bot?.token) === telegramBotId && Number.isFinite(Number(bot?.id)));
  const minTime = requestTime - 2 * 60 * 1000;
  const maxTime = requestTime + 30 * 60 * 1000;
  const matches = sameTelegramBot.filter(bot => {
    const created = Date.parse(bot.created_at || "");
    return Number.isFinite(created) && created >= minTime && created <= maxTime;
  });
  return { matches, sameTelegramBot };
}
async function startAndVerify(botId) {
  const current = await bbFetch("/bots/" + encodeURIComponent(botId));
  const currentStatus = String(current?.status || "").toLowerCase();
  if (currentStatus === "works") return { started: true, bot: current };
  if (current?.invalid_token_at || currentStatus === "invalid_token" || currentStatus === "missing_token") {
    return { started: false, permanent: true, status: "invalid_token", bot: current };
  }

  // BB's start endpoint returns the bot record. Its "works" status is the
  // authoritative confirmation; otherwise the Maker schedules another check.
  const launched = await bbFetch(
    "/bots/" + encodeURIComponent(botId) + "/status",
    "POST",
    { status: "start_launch" }
  );
  const launchedStatus = String(launched?.status || "").toLowerCase();
  if (launchedStatus === "works") return { started: true, bot: launched };
  if (launched?.invalid_token_at || launchedStatus === "invalid_token" || launchedStatus === "missing_token") {
    return { started: false, permanent: true, status: "invalid_token", bot: launched };
  }
  return { started: false, permanent: false, status: launchedStatus || currentStatus || "starting", bot: launched };
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ ok: false, status: "method_not_allowed" });
  if (req.query?.skip === "1") return res.status(200).json({ ok: true, status: "skipped" });
  const requestId = String(req.query?.request_id || "");
  const adminId = String(req.query?.admin_id || "");
  if (!/^KAP[0-9A-Z_]{8,40}$/.test(requestId) || !/^\d{5,20}$/.test(adminId)) return res.status(400).json({ ok: false, status: "invalid_request" });
  if (!process.env.BB_API_KEY) return res.status(503).json({ ok: false, status: "bb_api_key_missing" });
  const requestTime = parseRequestTime(requestId);
  if (!requestTime) return res.status(400).json({ ok: false, status: "invalid_or_expired_request" });
  const telegramBotId = String(req.query?.telegram_bot_id || "");
  if (!/^\d{5,15}$/.test(telegramBotId)) return res.status(400).json({ ok: false, status: "invalid_telegram_bot_id" });
  try {
    let result = { matches: [], sameTelegramBot: [] };
    for (let attempt = 0; attempt < 5; attempt++) {
      result = await findMatchingBots(requestTime, telegramBotId);
      if (result.matches.length || result.sameTelegramBot.length) break;
      if (attempt < 4) await delay(700);
    }
    if (result.sameTelegramBot.length > 1) return res.status(409).json({ ok: false, status: "duplicate_clones_detected", matchingBots: result.sameTelegramBot.length, botIds: result.sameTelegramBot.map(bot => String(bot.id)) });
    if (result.sameTelegramBot.length === 1 && result.matches.length === 0) return res.status(409).json({ ok: false, status: "telegram_bot_already_registered", botId: String(result.sameTelegramBot[0].id) });
    if (result.matches.length === 0) {
      if (result.sameTelegramBot.length === 1) {
        const botId = String(result.sameTelegramBot[0].id);
        const launch = await startAndVerify(botId);
        if (launch.started) return res.status(200).json({ ok: true, status: "started", botId });
        if (launch.permanent) return res.status(422).json({ ok: false, status: "launch_rejected", reason: launch.status, botId });
        return res.status(202).json({ ok: true, status: "launch_in_progress", botId, bbStatus: launch.status });
      }
      return res.status(202).json({ ok: true, status: "install_not_visible_yet" });
    }
    if (result.matches.length > 1) return res.status(409).json({ ok: false, status: "duplicate_clones_detected", matchingBots: result.matches.length, botIds: result.matches.map(bot => String(bot.id)) });
    const botId = String(result.matches[0].id);
    const launch = await startAndVerify(botId);
    if (launch.started) return res.status(200).json({ ok: true, status: "started", botId });
    if (launch.permanent) return res.status(422).json({ ok: false, status: "launch_rejected", reason: launch.status, botId });
    return res.status(202).json({ ok: true, status: "launch_in_progress", botId, bbStatus: launch.status });
  } catch (error) {
    console.error("bb_launch_sync_failed", Number(error?.status) || "network_error", String(error?.code || ""));
    return res.status(502).json({ ok: false, status: "bb_api_error", reason: String(error?.code || (Number(error?.status) === 401 ? "bb_api_unauthorized" : "temporary_api_error")) });
  }
}
