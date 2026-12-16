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
  const match = /^(\d{5,15}):[A-Za-z0-9_-]{20,}$/.exec(token);
  return match ? match[1] : "";
}
function auditAuthorized(req) {
  const configured = String(process.env.BB_AUDIT_KEY || "");
  const supplied = String(req.headers?.["x-bb-audit-key"] || "");
  return configured.length >= 32 && supplied.length === configured.length && supplied === configured;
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
async function findMatchingBotsByUsername(requestTime, username) {
  const bots = rowsFrom(await bbFetch("/bots"));
  const minTime = requestTime - 2 * 60 * 1000;
  const maxTime = requestTime + 30 * 60 * 1000;
  const candidates = bots.filter(bot => {
    const created = Date.parse(bot.created_at || "");
    return Number.isFinite(created) && created >= minTime && created <= maxTime &&
      typeof bot.token === "string" && /^\d{5,15}:[A-Za-z0-9_-]{20,}$/.test(bot.token);
  });
  const matches = [];
  for (const bot of candidates) {
    try {
      const response = await fetch("https://api.telegram.org/bot" + bot.token + "/getMe");
      if (!response.ok) continue;
      const data = await response.json();
      const actual = String(data?.result?.username || "").replace(/^@/, "").toLowerCase();
      if (data?.ok === true && actual === username.replace(/^@/, "").toLowerCase()) matches.push(bot);
    } catch (_) {}
  }
  return matches;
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
  let launched;
  try {
    launched = await bbFetch(
      "/bots/" + encodeURIComponent(botId) + "/status",
      "POST",
      { status: "start_launch" }
    );
  } catch (error) {
    const code = String(error?.code || "").toLowerCase();
    if (code === "invalid_token" || code === "missing_token") {
      return { started: false, permanent: true, status: code };
    }
    if (Number(error?.status) === 406) {
      return { started: false, permanent: false, status: code || "startup_rejected_temporarily" };
    }
    throw error;
  }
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
  // Diagnostics and manual bot starts are private owner operations, never public URL actions.
  if ((req.query?.inspect === "1" || typeof req.query?.start_bot_id === "string") && !auditAuthorized(req)) {
    return res.status(404).json({ ok: false, status: "not_found" });
  }
  if (req.query?.skip === "1") return res.status(200).json({ ok: true, status: "skipped" });
  const requestId = String(req.query?.request_id || "");
  const adminId = String(req.query?.admin_id || "");
  const inspectOnly = req.query?.inspect === "1" && typeof req.query?.bot_ids === "string";
  const manualStart = typeof req.query?.start_bot_id === "string";
  if (!/^\d{5,20}$/.test(adminId) || (!inspectOnly && !manualStart && !/^KAP[0-9A-Z_]{8,40}$/.test(requestId))) return res.status(400).json({ ok: false, status: "invalid_request" });
  if (!process.env.BB_API_KEY) return res.status(503).json({ ok: false, status: "bb_api_key_missing" });
  // Owner-only manual start for one explicitly selected customer bot.
  if (typeof req.query?.start_bot_id === "string") {
    const botId = req.query.start_bot_id.trim();
    if (adminId !== "8962668743" || !/^\d{1,20}$/.test(botId)) {
      return res.status(403).json({ ok: false, status: "forbidden" });
    }
    try {
      const launch = await startAndVerify(botId);
      if (launch.started) return res.status(200).json({ ok: true, status: "started", botId });
      if (launch.permanent) return res.status(422).json({ ok: false, status: "launch_rejected", reason: launch.status, botId });
      return res.status(202).json({ ok: true, status: "launch_in_progress", botId, bbStatus: launch.status });
    } catch (error) {
      console.error("bb_manual_start_failed", Number(error?.status) || "network_error", String(error?.code || ""));
      return res.status(502).json({ ok: false, status: "bb_api_error", reason: String(error?.code || "temporary_api_error"), botId });
    }
  }
  if (req.query?.inspect === "1" && typeof req.query?.bot_ids === "string") {
    const ids = String(req.query.bot_ids).split(",").map(value => value.trim()).filter(value => /^\d{1,20}$/.test(value)).slice(0, 10);
    if (!ids.length) return res.status(400).json({ ok: false, status: "invalid_bot_ids" });
    try {
      const details = await Promise.all(ids.map(async botId => {
        const response = await bbFetch("/bots/" + encodeURIComponent(botId));
        const record = response?.bot || response?.data || response?.result || response;
        return {
          botId,
          status: String(record?.status || record?.state || "not_exposed"),
          statusCode: record?.status_code === undefined ? null : record.status_code,
          lastRunAt: record?.last_run_at || null,
          deadAt: record?.dead_at || null,
          updatedAt: record?.updated_at || null,
          invalidToken: Boolean(record?.invalid_token_at)
        };
      }));
      return res.status(200).json({ ok: true, status: "inspection_only", matchingBots: details });
    } catch (error) {
      console.error("bb_readonly_inspection_failed", Number(error?.status) || "network_error", String(error?.code || ""));
      return res.status(502).json({ ok: false, status: "bb_api_error", reason: String(error?.code || "temporary_api_error") });
    }
  }
  const requestTime = parseRequestTime(requestId);
  if (!requestTime) return res.status(400).json({ ok: false, status: "invalid_or_expired_request" });
  const telegramBotId = String(req.query?.telegram_bot_id || "");
  const username = String(req.query?.bot_username || "").replace(/^@/, "");
  if (!/^\d{5,15}$/.test(telegramBotId) && !/^[A-Za-z0-9_]{5,32}$/.test(username)) {
    return res.status(400).json({ ok: false, status: "invalid_bot_identity" });
  }
  try {
    let matchingBots = [];
    if (/^\d{5,15}$/.test(telegramBotId)) {
      let result = { matches: [], sameTelegramBot: [] };
      for (let attempt = 0; attempt < 5; attempt++) {
        result = await findMatchingBots(requestTime, telegramBotId);
        if (result.matches.length || result.sameTelegramBot.length) break;
        if (attempt < 4) await delay(700);
      }
      if (result.sameTelegramBot.length > 1) return res.status(409).json({ ok: false, status: "duplicate_clones_detected", matchingBots: result.sameTelegramBot.length, botIds: result.sameTelegramBot.map(bot => String(bot.id)) });
      if (result.sameTelegramBot.length === 1 && result.matches.length === 0) return res.status(409).json({ ok: false, status: "telegram_bot_already_registered", botId: String(result.sameTelegramBot[0].id) });
      matchingBots = result.matches;
    } else {
      for (let attempt = 0; attempt < 3; attempt++) {
        matchingBots = await findMatchingBotsByUsername(requestTime, username);
        if (matchingBots.length) break;
        if (attempt < 2) await delay(1000);
      }
    }
    if (req.query?.inspect === "1") {
      const details = await Promise.all(matchingBots.map(async bot => {
        const response = await bbFetch("/bots/" + encodeURIComponent(String(bot.id)));
        const record = response?.bot || response?.data || response?.result || response;
        return {
          botId: String(bot.id),
          status: String(record?.status || response?.status || bot?.status || bot?.state || "not_exposed"),
          responseKeys: Object.keys(response || {}).filter(key => key !== "token"),
          createdAt: bot?.created_at || null,
          invalidToken: Boolean(record?.invalid_token_at)
        };
      }));
      return res.status(200).json({ ok: true, status: "inspection_only", matchingBots: details });
    }
    if (matchingBots.length === 0) return res.status(202).json({ ok: true, status: "install_not_visible_yet" });
    if (matchingBots.length > 1) return res.status(409).json({ ok: false, status: "duplicate_clones_detected", matchingBots: matchingBots.length, botIds: matchingBots.map(bot => String(bot.id)) });
    const botId = String(matchingBots[0].id);
    const launch = await startAndVerify(botId);
    if (launch.started) return res.status(200).json({ ok: true, status: "started", botId });
    if (launch.permanent) return res.status(422).json({ ok: false, status: "launch_rejected", reason: launch.status, botId });
    return res.status(202).json({ ok: true, status: "launch_in_progress", botId, bbStatus: launch.status });
  } catch (error) {
    console.error("bb_launch_sync_failed", Number(error?.status) || "network_error", String(error?.code || ""));
    return res.status(502).json({ ok: false, status: "bb_api_error", reason: String(error?.code || (Number(error?.status) === 401 ? "bb_api_unauthorized" : "temporary_api_error")) });
  }
}
