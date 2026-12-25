export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold text-foreground">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground">Last updated: December 2026</p>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          WaPulse respects your privacy. All WhatsApp Business API credentials, webhooks, and customer conversation records are encrypted at rest and isolated per workspace using Row-Level Security (RLS).
        </p>
        <p>
          We do not sell customer data or message contents to third parties. When Managed AI is enabled, prompts are processed strictly to generate requested drafts or automated customer replies.
        </p>
      </div>
    </div>
  );
}
