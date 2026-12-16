export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" || String(req.query?.admin_id || "") !== "8962668743") {
    return res.status(403).json({ ok: false });
  }
  const apiKey = process.env.BB_API_KEY;
  if (!apiKey) return res.status(503).json({ ok: false, reason: "bb_api_key_missing" });
  if (req.query?.bots === "1") {
    try {
      const url = new URL("https://api.bots.business/v2/bots");
      url.searchParams.set("api_key", apiKey);
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
      const raw = await response.text();
      let data;
      try { data = JSON.parse(raw); } catch (e) { data = []; }
      if (!response.ok) return res.status(502).json({ ok: false, reason: "bb_api_error", status: response.status });
      const rows = Array.isArray(data) ? data : Array.isArray(data?.bots) ? data.bots : Array.isArray(data?.result) ? data.result : [];
      const recent = rows.map(item => ({
        id: String(item.id ?? ""),
        name: String(item.name ?? ""),
        status: String(item.status ?? "unknown"),
        created_at: item.created_at ?? null,
        invalid_token: Boolean(item.invalid_token_at)
      })).sort((a, b) => Date.parse(b.created_at || "") - Date.parse(a.created_at || "")).slice(0, 40);
      return res.status(200).json({ ok: true, botCount: rows.length, recentBots: recent });
    } catch (error) {
      console.error("bb_bot_diagnostic_failed", Number(error?.status) || "network_error");
      return res.status(502).json({ ok: false, reason: "temporary_api_error" });
    }
  }
  try {
    const normalized = [];
    const pageSignatures = {};
    let pageCount = 0;
    for (let page = 1; page <= 10; page++) {
      const url = new URL("https://api.bots.business/v2/bots/3016437/commands");
      url.searchParams.set("api_key", apiKey);
      url.searchParams.set("page", String(page));
      url.searchParams.set("q", "");
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
      const raw = await response.text();
      let data;
      try { data = JSON.parse(raw); } catch (e) { data = {}; }
      if (!response.ok) return res.status(502).json({ ok: false, reason: "bb_api_error", status: response.status, page });
      const rows = Array.isArray(data) ? data : Array.isArray(data?.commands) ? data.commands : Array.isArray(data?.result) ? data.result : [];
      if (!rows.length) break;
      const signature = String(rows[0]?.id ?? "") + ":" + String(rows[rows.length - 1]?.id ?? "") + ":" + rows.length;
      if (pageSignatures[signature]) break;
      pageSignatures[signature] = true;
      pageCount++;
      for (const item of rows) {
        normalized.push({
          id: String(item.id ?? ""),
          command: String(item.command ?? ""),
          updated_at: item.updated_at ?? null,
          created_at: item.created_at ?? null,
          need_reply: Boolean(item.need_reply),
          auto_retry_time: item.auto_retry_time ?? null,
          aliases: Array.isArray(item.aliases) ? item.aliases.map(alias => alias.command) : [],
          code_present: typeof item.code === "string" && item.code.length > 0
        });
      }
    }
    const grouped = {};
    for (const item of normalized) {
      if (!grouped[item.command]) grouped[item.command] = [];
      grouped[item.command].push(item);
    }
    const duplicateCommandGroups = Object.entries(grouped)
      .filter(([, items]) => items.length > 1)
      .map(([command, items]) => {
        items.sort((a, b) => Date.parse(b.updated_at || b.created_at || "") - Date.parse(a.updated_at || a.created_at || ""));
        return {
          command,
          count: items.length,
          keep_id: items[0].id,
          duplicate_ids: items.slice(1).map(item => item.id),
          entries: items.map(item => ({ id: item.id, created_at: item.created_at, updated_at: item.updated_at, need_reply: item.need_reply }))
        };
      });
    const duplicates = duplicateCommandGroups.map(({ command, count }) => ({ command, count }));
    return res.status(200).json({
      ok: true,
      makerBotId: "3016437",
      commandCount: normalized.length,
      pageCount,
      duplicateCommands: duplicates,
      duplicateCommandGroups,
      tokenHandlers: normalized.filter(item => /token_input|create_username_input|bb_launch_check/.test(item.command) || item.command === "*"),
      pageOneOnly: false
    });
  } catch (error) {
    console.error("bb_command_diagnostic_failed", Number(error?.status) || "network_error");
    return res.status(502).json({ ok: false, reason: "temporary_api_error" });
  }
}