// Vercel serverless health endpoint. Never returns or logs secret values.
export default function handler(_req, res) {
  const bbApiKeyConfigured = Boolean(process.env.BB_API_KEY);

  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    ok: true,
    service: "kap-bot-factory-deployer",
    deploymentEnabled: false,
    stage: bbApiKeyConfigured ? "credentials_partial" : "scaffold",
    checks: {
      bbApiKeyConfigured
    },
    message: bbApiKeyConfigured
      ? "Bots.Business API key is configured. Secure token handoff, durable one-time storage, Telegram verification, and customer-bot deployment are not enabled."
      : "Health check only. Bots.Business API key is not configured."
  });
}
