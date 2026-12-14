// Vercel serverless health endpoint. Intentionally handles no credentials.
export default function handler(_req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    ok: true,
    service: "kap-bot-factory-deployer",
    deploymentEnabled: false,
    stage: "scaffold",
    message: "Health check only. Token intake and BB deployment are not enabled."
  });
}
