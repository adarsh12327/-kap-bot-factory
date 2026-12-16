function rows(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.bots)) return data.bots;
  if (Array.isArray(data?.commands)) return data.commands;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

async function bb(path) {
  const url = new URL("https://api.bots.business/v2" + path);
  url.searchParams.set("api_key", process.env.BB_API_KEY);
  const response = await fetch(url, { headers: { "Accept": "application/json" } });
  if (!response.ok) throw new Error("BB API HTTP " + response.status);
  return response.json();
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, private");
  if (req.method !== "GET") return res.status(405).json({ ok: false });
  const supplied = String(req.query?.key || "");
  if (!process.env.BB_AUDIT_KEY || supplied !== process.env.BB_AUDIT_KEY) {
    return res.status(404).json({ ok: false });
  }
  if (!process.env.BB_API_KEY) return res.status(503).json({ ok: false, error: "BB_API_KEY missing" });

  try {
    const [botData, commandData] = await Promise.all([
      bb("/bots"),
      bb("/bots/3016437/commands")
    ]);
    const bots = rows(botData);
    const commands = rows(commandData);
    const byTokenId = new Map();
    for (const b of bots) {
      const token = String(b.token || "");
      const tokenId = token.includes(":") ? token.split(":")[0] : "";
      if (!tokenId) continue;
      if (!byTokenId.has(tokenId)) byTokenId.set(tokenId, []);
      byTokenId.get(tokenId).push({
        bbBotId: b.id,
        name: b.name || null,
        createdAt: b.created_at || null,
        status: b.status || null,
        protected: b.is_protected ?? null
      });
    }
    const duplicateTokenGroups = [];
    for (const [tokenId, group] of byTokenId.entries()) {
      if (group.length > 1) duplicateTokenGroups.push({ telegramBotId: tokenId, count: group.length, bots: group });
    }
    duplicateTokenGroups.sort((a,b) => b.count - a.count);

    const critical = new Set([
      "/create", "/create_type_referral", "/create_preview_green",
      "/create_preview_blue", "/create_preview_purple",
      "/create_apply_theme", "/create_plan_free", "/create_plan_premium",
      "/create_username_input", "/create_token_input"
    ]);
    const counts = new Map();
    for (const c of commands) {
      const name = String(c.command || "").trim();
      if (critical.has(name)) {
        if (!counts.has(name)) counts.set(name, []);
        counts.get(name).push({ commandId: c.id, updatedAt: c.updated_at || null, createdAt: c.created_at || null });
      }
    }
    const criticalCommands = [...counts.entries()].map(([command, entries]) => ({
      command, count: entries.length, entries
    }));
    const duplicateCommands = criticalCommands.filter(c => c.count > 1);

    return res.status(200).json({
      ok: true,
      generatedAt: new Date().toISOString(),
      accountBotCount: bots.length,
      duplicateTokenGroups,
      mainMakerBotId: 3016437,
      mainMakerCommandCount: commands.length,
      criticalCommands,
      duplicateCriticalCommands: duplicateCommands
    });
  } catch (error) {
    console.error("bb_audit_failed", Number(error?.message?.match(/HTTP (\d+)/)?.[1]) || "network_error");
    return res.status(502).json({ ok: false, error: "BB audit request failed" });
  }
}
