export default function AcceptableUsePolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold text-foreground">
        Acceptable Use &amp; WhatsApp Messaging Policy
      </h1>
      <p className="text-sm text-muted-foreground">Last updated: December 2026</p>

      <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">1. Explicit Opt-In Requirement</h2>
          <p>
            All customers using WaPulse must obtain verifiable opt-in consent from recipients before sending outbound WhatsApp broadcasts or automated notifications. Unsolicited spam or purchased phone lists are strictly prohibited.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">2. Meta Commerce &amp; Messaging Compliance</h2>
          <p>
            You must comply with Meta&apos;s WhatsApp Business Messaging Policy and Commerce Policy. Prohibited categories include illegal goods, regulated substances, deceptive financial schemes, and harassment.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">3. Opt-Out Honoring</h2>
          <p>
            If a contact replies with <code className="font-mono">STOP</code>, <code className="font-mono">UNSUBSCRIBE</code>, or requests not to be contacted, you must immediately cease marketing broadcasts to that number. WaPulse reserves the right to suspend workspaces that trigger high block/spam rates.
          </p>
        </section>
      </div>
    </div>
  );
}
