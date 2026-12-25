import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

const PAIN_POINTS = [
  {
    industry: 'D2C & Retail',
    problem: 'Number bans & low broadcast delivery from unofficial bulk senders',
    solution:
      'WaPulse runs strictly on the Official Meta Cloud API with template compliance, live Sent → Delivered → Read funnels, and 1-click retargeting.',
  },
  {
    industry: 'Real Estate & EdTech',
    problem: 'Hot leads lost after the 24-hour WhatsApp reply window expires',
    solution:
      'Every chat shows a live 24h countdown badge (18h left / Expiring) with an Expiring triage tab and 1-click Meta Template reopen.',
  },
  {
    industry: 'Support & Service Teams',
    problem: 'Complex AI API key setup, high per-seat AI fees & unverified bots',
    solution:
      'Zero-key Managed AI works out of the box—just upload your FAQ/CSV docs and test every chatbot branch in our Live Flow Simulator.',
  },
  {
    industry: 'Marketing & Agencies',
    problem: 'Zero ROI visibility on Click-to-WhatsApp Ads & scattered spreadsheets',
    solution:
      'Automatic Meta referral & ctwa_clid capture attributes every ad lead directly to your Kanban sales pipeline and Smart Segments.',
  },
  {
    industry: 'E-Commerce & Fintech',
    problem: 'Abandoned carts and COD/payment drop-offs going unrecovered',
    solution:
      'Webhook-ready Shopify, WooCommerce, Razorpay, and Stripe connectors trigger instant order, payment, and recovery messages.',
  },
  {
    industry: 'Multi-Agent Operations',
    problem: 'Agents colliding on one phone or accidentally texting internal notes',
    solution:
      'Team Inbox 2.0 separates public Replies from private amber Internal Notes and tracks agent assignment across your whole team.',
  },
];

export function PainPointsSection() {
  return (
    <section className="border-y border-border bg-muted/25 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            Why Teams Switch to WaPulse
          </span>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Real-time WhatsApp API bottlenecks—solved out of the box
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Businesses face critical operational failures with raw WhatsApp APIs and legacy tools. Here is how WaPulse eliminates them.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PAIN_POINTS.map((item) => (
            <div
              key={item.industry}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6"
            >
              <div className="space-y-3">
                <span className="inline-block rounded-md bg-muted px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {item.industry}
                </span>

                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <p className="text-xs font-medium leading-relaxed text-foreground">
                    {item.problem}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.solution}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
