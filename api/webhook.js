/*
 * KAP Bot Factory — legacy Vercel webhook disabled.
 *
 * Main Maker updates are handled by Bots.Business only. This endpoint must
 * never process the same Telegram updates as the BB Main Maker.
 * No Redis, database, token intake, or bot installation is performed here.
 */
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }
  return res.status(410).json({
    ok: false,
    error: "legacy_webhook_disabled",
    message: "Use the Bots.Business Main Maker webhook only."
  });
}
