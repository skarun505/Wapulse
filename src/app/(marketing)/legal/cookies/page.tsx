export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold text-foreground">Cookie Policy</h1>
      <p className="text-sm text-muted-foreground">Last updated: December 2026</p>

      <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">1. Essential Cookies</h2>
          <p>
            WaPulse uses strictly necessary session cookies (powered by Supabase Auth) to keep you signed in securely, protect against CSRF, and route you to your company workspace.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">2. Preference Storage</h2>
          <p>
            We store lightweight UI preferences in your browser&apos;s <code className="font-mono">localStorage</code> (such as light/dark mode, accent theme, sidebar collapse state, and saved contact segments) so the interface stays tailored to your workflow.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">3. Managing Cookies</h2>
          <p>
            You can clear or block cookies through your browser settings at any time; however, disabling essential authentication cookies will prevent signing into the CRM dashboard.
          </p>
        </section>
      </div>
    </div>
  );
}
