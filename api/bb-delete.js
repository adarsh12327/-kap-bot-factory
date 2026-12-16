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

async function bbFetch(path, method = "GET") {
  const url = new URL("https://api.bots.business/v2" + path);
  url.searchParams.set("api_key", process.env.BB_API_KEY);
  const response = await fetch(url, { method, signal: AbortSignal.timeout(12000) });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { data = raw; }
  if (!response.ok) {
    const error = new Error("Bots.Business API HTTP " + response.status);
    error.status = response.status;
    throw error;
  }
  return data;
}

function requestTimestamp(requestId) {
  const match = /^KAP([0-9A-Z]+)(?:_[0-9A-Z]+)?$/.exec(requestId);
  if (!match) return null;
  const timestamp = parseInt(match[1], 36);
  const now = Date.now();
  if (!Number.isFinite(timestamp) || timestamp < now - 30 * 24 * 60 * 60 * 1000 ||
      timestamp > now + 2 * 60 * 1000) return null;
  return timestamp;
}

async function findOwned(requestId, adminId) {
  const timestamp = requestTimestamp(requestId);
  if (!timestamp) return [];
  const data = await bbFetch("/bots");
  const minTime = timestamp - 2 * 60 * 1000;
  const maxTime = timestamp + 30 * 60 * 1000;
  const candidates = rowsFrom(data).filter(bot => {
    const created = Date.parse(bot.created_at || "");
    return Number.isFinite(Number(bot.id)) && Number.isFinite(created) &&
      created >= minTime && created <= maxTime;
  }).slice(0, 40);

  const matches = [];
  // Check a small batch concurrently instead of scanning up to 200 bots sequentially.
  for (let i = 0; i < candidates.length; i += 8) {
    const batch = candidates.slice(i, i + 8);
    const checked = await Promise.all(batch.map(async bot => {
      const props = await bbFetch("/bots/" + encodeURIComponent(bot.id) + "/properties");
      return String(propertyValue(props, "kap_factory_request_id") || "") === requestId &&
        String(propertyValue(props, "admin_id") || "") === adminId ? bot : null;
    }));
    for (const bot of checked) if (bot) matches.push(bot);
    if (matches.length > 1) break;
  }
  return matches;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    return res.status(405).json({ ok: false, status: "method_not_allowed" });
  }
  const requestId = String(req.query?.request_id || "");
  const adminId = String(req.query?.admin_id || "");
  if (!/^KAP[0-9A-Z_]{8,40}$/.test(requestId) ||
      !/^\\d{5,20}$/.test(adminId) || req.query?.confirm !== "yes") {
    return res.status(400).json({ ok: false, status: "invalid_or_unconfirmed_request" });
  }
  if (!process.env.BB_API_KEY) {
    return res.status(503).json({ ok: false, status: "bb_api_key_missing" });
  }
  try {
    const matches = await findOwned(requestId, adminId);
    if (matches.length === 0) {
      return res.status(404).json({ ok: false, status: "owned_bot_not_found" });
    }
    if (matches.length !== 1) {
      return res.status(409).json({
        ok: false,
        status: "multiple_matches_no_delete",
        matchingBots: matches.length
      });
    }
    const botId = String(matches[0].id);
    await bbFetch("/bots/" + encodeURIComponent(botId), "DELETE");
    return res.status(200).json({ ok: true, status: "deleted", botId });
  } catch (error) {
    // Never log API URLs, API keys, bot tokens, or BB response bodies.
    console.error("bb_delete_failed", Number(error?.status) || "network_or_timeout_error");
    return res.status(502).json({ ok: false, status: "bb_api_error" });
  }
}
