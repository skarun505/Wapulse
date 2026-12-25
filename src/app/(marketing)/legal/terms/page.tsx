export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold text-foreground">Terms of Service</h1>
      <p className="text-sm text-muted-foreground">Last updated: December 2026</p>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          By using WaPulse, you agree to comply with Meta&apos;s WhatsApp Business Messaging Policy and only send broadcasts to contacts who have explicitly opted in to receive WhatsApp communications.
        </p>
        <p>
          Platform subscriptions cover software access and workspace quotas; Meta per-conversation messaging charges apply separately according to Meta&apos;s rate card.
        </p>
      </div>
    </div>
  );
}
