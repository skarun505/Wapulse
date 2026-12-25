'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const FAQS = [
  {
    q: 'Do my customers or team need to enter an OpenAI or Anthropic API key?',
    a: 'No! WaPulse includes Managed AI out of the box—AI Reply Drafts, the 24/7 Auto-Reply Bot, and Knowledge Base search work immediately with zero API key setup.',
  },
  {
    q: 'Can I connect LeadSquared (LSQ), Zoho, HubSpot, Salesforce, or my own CRM?',
    a: 'Yes. Inside Integrations Hub, we provide ready-to-paste webhook & REST API payloads mapped to your Approved WhatsApp Templates for LSQ, Salesforce, Zoho, HubSpot, and any custom CRM.',
  },
  {
    q: 'How does seat-based pricing work?',
    a: 'Starter starts at ₹500/mo ($6/mo annual) with 1 seat included. As your team grows, you can add extra agents per seat or upgrade to Growth/Pro for more included seats, Flow Builder, and CTWA Ads attribution.',
  },
  {
    q: 'Is WaPulse built on the Official WhatsApp Business API?',
    a: 'Yes. WaPulse connects directly to Meta’s official WhatsApp Business Cloud API with AES-256-GCM encrypted tokens and HMAC-SHA256 verified webhooks—protecting your number from unofficial-tool bans.',
  },
  {
    q: 'Are Meta template charges separate from WaPulse plans?',
    a: 'Yes. Meta bills per delivered Marketing, Utility, or Authentication template based on the recipient’s country. Replies inside the 24-hour customer service window are free.',
  },
];

export function HomeFaq() {
  return (
    <section className="border-t border-border bg-muted/20 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Everything you need to know about launching WaPulse for your team.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-card px-6 py-2">
          <Accordion>
            {FAQS.map((item, idx) => (
              <AccordionItem key={item.q} value={`faq-${idx}`}>
                <AccordionTrigger className="py-4 text-sm font-semibold text-foreground hover:no-underline">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
