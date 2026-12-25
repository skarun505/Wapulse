import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/layout/brand-logo';

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Team Inbox 2.0', href: '/features#inbox' },
      { label: 'Broadcast Campaigns', href: '/features#campaigns' },
      { label: 'No-Code Flow Builder', href: '/features#flows' },
      { label: 'Managed AI Agents', href: '/features#ai' },
      { label: 'Click-to-WhatsApp Ads', href: '/features#ads' },
      { label: 'Pricing & Estimator', href: '/pricing' },
    ],
  },
  {
    title: 'Industries',
    links: [
      { label: 'E-Commerce & D2C', href: '/solutions#ecommerce' },
      { label: 'EdTech & Coaching', href: '/solutions#edtech' },
      { label: 'Healthcare & Clinics', href: '/solutions#healthcare' },
      { label: 'Real Estate & Property', href: '/solutions#realestate' },
      { label: 'Travel & Hospitality', href: '/solutions#travel' },
      { label: 'Fintech & Insurance', href: '/solutions#fintech' },
      { label: 'Automotive', href: '/solutions#automotive' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'Sales & Lead Gen', href: '/solutions#sales' },
      { label: 'Customer Support', href: '/solutions#support' },
      { label: 'Integrations Hub', href: '/connectors' },
      { label: 'Book a Demo', href: '/book-demo' },
      { label: 'Sign In', href: '/login' },
      { label: 'Start Free Trial', href: '/signup' },
    ],
  },
  {
    title: 'Policies & Legal',
    links: [
      { label: 'Privacy Policy', href: '/legal/privacy' },
      { label: 'Terms of Service', href: '/legal/terms' },
      { label: 'Refund & Cancellation', href: '/legal/refund' },
      { label: 'Cookie Policy', href: '/legal/cookies' },
      { label: 'Acceptable Use Policy', href: '/legal/acceptable-use' },
      { label: 'Security & GDPR', href: '/legal/security' },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-6">
          <div className="space-y-4 lg:col-span-2">
            <BrandLogo size="md" />
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              The complete WhatsApp Business CRM, Marketing Automation, Visual Flow Builder, and Managed AI suite built for high-growth teams.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Official WhatsApp Cloud API Ready
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} WaPulse. All rights reserved.</p>
          <p>Built on the Official WhatsApp Business Platform · AES-256-GCM Encrypted</p>
        </div>
      </div>
    </footer>
  );
}
