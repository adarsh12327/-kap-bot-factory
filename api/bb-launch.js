function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function parseRequestTime(requestId) {
  const match = /^KAP([0-9A-Z]+)(?:_[0-9A-Z]+)?$/.exec(requestId);
  if (!match) return null;
  const value = parseInt(match[1], 36);
  if (!Number.isFinite(value)) return null;
  const now = Date.now();
  if (value < now - 60 * 60 * 1000 || value > now + 2 * 60 * 1000) return null;
  return value;
}

function rowsFrom(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.bots)) return data.bots;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function propertyValue(data, wanted) {
  const stack = Array.isArray(data) ? [...data] : [data];
  const seen = new Set();
  while (stack.length) {
    const item = stack.pop();
    if (!item || typeof item !== "object" || seen.has(item)) continue;
    seen.add(item);
    if (Array.isArray(item)) {
      for (const child of item) stack.push(child);
      continue;
    }
    const name = item.name ?? item.key ?? item.property_name ?? item.property;
    if (String(name ?? "") === wanted) {
      return item.value ?? item.property_value ?? item.val ?? null;
    }
    for (const child of Object.values(item)) {
      if (child && typeof child === "object") stack.push(child);
    }
  }
  return null;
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
  try { data = JSON.parse(text); } catch { data = text; }
  if (!response.ok) {
    const error = new Error("Bots.Business API returned HTTP " + response.status);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function findMatchingBots(requestId, adminId, requestTime) {
  const botsData = await bbFetch("/bots");
  const bots = rowsFrom(botsData);
  const minTime = requestTime - 2 * 60 * 1000;
  const maxTime = requestTime + 30 * 60 * 1000;
  const candidates = bots.filter(bot => {
    const created = Date.parse(bot.created_at || "");
    return Number.isFinite(Number(bot.id)) &&
      Number.isFinite(created) && created >= minTime && created <= maxTime;
  }).slice(0, 30);

  const matches = [];
  for (const candidate of candidates) {
    const props = await bbFetch("/bots/" + encodeURIComponent(candidate.id) + "/properties");
    const storedRequest = propertyValue(props, "kap_factory_request_id");
    const storedAdmin = propertyValue(props, "admin_id");
    if (String(storedRequest ?? "") === requestId &&
        String(storedAdmin ?? "") === adminId) {
      matches.push(candidate);
    }
  }
  return matches;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ ok: false, status: "method_not_allowed" });
  if (req.query?.skip === "1") return res.status(200).json({ ok: true, status: "skipped" });

  const requestId = String(req.query?.request_id || "");
  const adminId = String(req.query?.admin_id || "");
  if (!/^KAP[0-9A-Z_]{8,40}$/.test(requestId) || !/^\d{5,20}$/.test(adminId)) {
    return res.status(400).json({ ok: false, status: "invalid_request" });
  }
  if (!process.env.BB_API_KEY) {
    return res.status(503).json({ ok: false, status: "bb_api_key_missing" });
  }

  const requestTime = parseRequestTime(requestId);
  if (!requestTime) return res.status(400).json({ ok: false, status: "invalid_or_expired_request" });

  try {
    let matches = [];
    for (let attempt = 0; attempt < 5; attempt++) {
      matches = await findMatchingBots(requestId, adminId, requestTime);
      if (matches.length) break;
      if (attempt < 4) await delay(700);
    }

    if (matches.length === 0) {
      return res.status(202).json({ ok: true, status: "install_not_visible_yet" });
    }
    if (matches.length > 1) {
      return res.status(409).json({
        ok: false,
        status: "duplicate_clones_detected",
        matchingBots: matches.length
      });
    }

    const botId = String(matches[0].id);
    let bot = matches[0];
    if (String(bot.status || "").toLowerCase() !== "works") {
      await bbFetch("/bots/" + encodeURIComponent(botId) + "/status", "POST", { status: "start_launch" });
      bot = await bbFetch("/bots/" + encodeURIComponent(botId));
    }

    const status = String(bot.status || "").toLowerCase();
    if (status === "works") {
      return res.status(200).json({ ok: true, status: "started", botId });
    }
    return res.status(202).json({ ok: true, status: "launch_requested", botId, bbStatus: status || "unknown" });
  } catch (error) {
    // Do not log API URLs, API keys, bot tokens, or BB response bodies.
    console.error("bb_launch_sync_failed", Number(error?.status) || "network_error");
    return res.status(502).json({ ok: false, status: "bb_api_error" });
  }
}
