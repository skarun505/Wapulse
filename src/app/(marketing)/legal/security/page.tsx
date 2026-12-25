export default function SecurityPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold text-foreground">
        Security, Data Protection &amp; GDPR
      </h1>
      <p className="text-sm text-muted-foreground">Last updated: December 2026</p>

      <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">1. Encryption at Rest &amp; in Transit</h2>
          <p>
            Sensitive credentials—including Meta permanent access tokens, AI keys, and webhook secrets—are encrypted at rest using AES-256-GCM before storage. All API traffic is served over TLS/HTTPS.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">2. Tenant Isolation (Row-Level Security)</h2>
          <p>
            Every workspace is isolated at the PostgreSQL database layer using strict Row-Level Security (RLS) policies, ensuring contacts, conversations, and broadcasts are never accessible across tenants.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">3. Webhook Signature Verification</h2>
          <p>
            All inbound Meta WhatsApp Cloud API webhooks are verified via HMAC-SHA256 (<code className="font-mono">X-Hub-Signature-256</code>) before any message or status event is processed.
          </p>
        </section>
      </div>
    </div>
  );
}
