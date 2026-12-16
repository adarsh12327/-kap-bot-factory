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

function page(res, status, title, message, returnUrl) {
  res.status(status);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  const back = returnUrl
    ? '<p><a style="display:inline-block;padding:12px 18px;background:#16834a;color:#fff;border-radius:8px;text-decoration:none" href="' + returnUrl + '">Return to KAP Bot Factory</a></p>'
    : "";
  return res.send('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>KAP Bot Factory</title></head><body style="font-family:Arial,sans-serif;background:#101713;color:#f3f6f4;padding:28px;max-width:560px;margin:30px auto"><h2>' + title + '</h2><p>' + message + '</p>' + back + '</body></html>');
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    return page(res, 405, "Request not allowed", "Use the confirmation link from your private Maker chat.");
  }
  const adminId = String(req.query?.admin_id || "");
  if (typeof req.query?.delete_clone_ids === "string") {
    const requested = String(req.query.delete_clone_ids).split(",").map(x => x.trim()).filter(Boolean);
    const allowed = new Set(["3016985", "3016984", "3016983"]);
    if (adminId !== "8962668743" || requested.length !== 3 || new Set(requested).size !== 3 || requested.some(id => !allowed.has(id))) {
      return page(res, 403, "Deletion not authorized", "Only the three previously identified duplicate clones can be deleted through this owner-only action.");
    }
    if (!process.env.BB_API_KEY) return page(res, 503, "Service not configured", "Bots.Business API access is not configured.");
    const results = [];
    for (const botId of requested) {
      try {
        await bbFetch("/bots/" + encodeURIComponent(botId), "DELETE");
        results.push({ botId, deleted: true });
      } catch (error) {
        results.push({ botId, deleted: false, status: Number(error?.status) || "network_error" });
      }
    }
    const allDeleted = results.every(item => item.deleted);
    return res.status(allDeleted ? 200 : 207).json({ ok: allDeleted, status: allDeleted ? "all_deleted" : "partial_result", results });
  }
  const requestId = String(req.query?.request_id || "");
  const adminId = String(req.query?.admin_id || "");
  const makerUsername = String(req.query?.maker_username || "").replace(/^@/, "");
  if (!/^KAP[0-9A-Z_]{8,40}$/.test(requestId) ||
      !/^\d{5,20}$/.test(adminId) ||
      !/^[A-Za-z0-9_]{5,32}$/.test(makerUsername) ||
      req.query?.confirm !== "yes") {
    return page(res, 400, "Invalid confirmation", "The deletion request could not be validated. No bot was deleted.");
  }
  if (!process.env.BB_API_KEY) {
    return page(res, 503, "Service not configured", "Bots.Business API access is not configured. No bot was deleted.");
  }
  try {
    const matches = await findOwned(requestId, adminId);
    if (matches.length === 0) {
      return page(res, 404, "Bot not found", "No exact matching customer bot was found. No bot was deleted.");
    }
    if (matches.length !== 1) {
      return page(res, 409, "Multiple matches — stopped", "More than one bot matched this request. For safety, nothing was deleted. Ask the Maker owner to review it.");
    }
    const botId = String(matches[0].id);
    await bbFetch("/bots/" + encodeURIComponent(botId), "DELETE");
    const returnUrl = "https://t.me/" + makerUsername + "?start=delete_done_" + encodeURIComponent(requestId);
    return page(res, 200, "Bot deleted successfully", "The exact customer bot was deleted from Bots.Business. Return to the Maker to remove its My Bots record.", returnUrl);
  } catch (error) {
    console.error("bb_delete_failed", Number(error?.status) || "network_or_timeout_error");
    return page(res, 502, "Deletion could not be confirmed", "Bots.Business returned an error. No success was reported; check the BB bot list before retrying.");
  }
}
