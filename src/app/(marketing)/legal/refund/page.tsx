export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold text-foreground">
        Refund &amp; Cancellation Policy
      </h1>
      <p className="text-sm text-muted-foreground">Last updated: December 2026</p>

      <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">1. Free Trial</h2>
          <p>
            WaPulse offers a 14-day free trial on eligible plans so your team can evaluate the Shared Inbox, Broadcasts, Flow Builder, and Managed AI before committing to a paid subscription.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">2. Subscription Cancellations</h2>
          <p>
            You may cancel your monthly or annual WaPulse subscription at any time from your workspace billing settings or by contacting support. Upon cancellation, your plan remains active until the end of the current billing cycle, and you will not be billed again.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">3. Refund Eligibility</h2>
          <p>
            Monthly subscriptions are non-refundable once the billing period has started, except in cases of duplicate charges or verified platform outages. Annual plans may be eligible for a full refund within 7 days of initial purchase if no bulk broadcasts (&gt;500 messages) have been dispatched.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">4. Meta Conversation Credits</h2>
          <p>
            WhatsApp Business API per-conversation charges billed directly by Meta or consumed via prepaid messaging credits are non-refundable once messages are delivered.
          </p>
        </section>
      </div>
    </div>
  );
}
