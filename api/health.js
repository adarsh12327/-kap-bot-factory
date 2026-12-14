export default function handler(_req, res) {
  const checks = {
    telegramBotTokenConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
    telegramWebhookSecretConfigured: Boolean(process.env.TELEGRAM_WEBHOOK_SECRET),
    webhookSetupSecretConfigured: Boolean(process.env.WEBHOOK_SETUP_SECRET),
    redisUrlConfigured: Boolean(process.env.REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_URL),
    redisTokenConfigured: Boolean(process.env.REDIS_REST_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN),
    ownerIdConfigured: Boolean(process.env.KAP_OWNER_ID),
    makerUsernameConfigured: Boolean(process.env.TELEGRAM_MAKER_BOT_USERNAME)
  };
  const ready = Object.values(checks).every(Boolean);
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    ok: true,
    service: "kap-bot-factory",
    stage: ready ? "configured_waiting_for_webhook" : "configuration_required",
    checks,
    tokenIntakeEnabled: false,
    customerDeploymentEnabled: false,
    message: ready
      ? "Runtime configuration is present. Register and verify the Telegram webhook before switching traffic."
      : "Telegram runtime and Redis configuration are incomplete. Token intake and customer deployment remain disabled."
  });
}
