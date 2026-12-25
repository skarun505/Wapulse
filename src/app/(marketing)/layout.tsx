import type { Metadata } from 'next';
import { MarketingNavbar } from '@/components/marketing/navbar';
import { MarketingFooter } from '@/components/marketing/footer';
import { WhatsAppWidget } from '@/components/marketing/whatsapp-widget';

export const metadata: Metadata = {
  title: {
    default: 'WaPulse — WhatsApp Business CRM, Broadcasts, Flows & AI',
    template: '%s — WaPulse',
  },
  description:
    'Grow your business on WhatsApp. Shared team inbox, high-deliverability broadcasts, no-code chatbot flows, managed AI agents, and Click-to-WhatsApp ads attribution.',
  robots: {
    index: true,
    follow: true,
  },
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <MarketingNavbar />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
      <WhatsAppWidget />
    </div>
  );
}
