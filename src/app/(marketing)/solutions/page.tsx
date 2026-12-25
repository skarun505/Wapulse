import Link from 'next/link';
import {
  ArrowRight,
  Building,
  Car,
  GraduationCap,
  Headphones,
  HeartPulse,
  Landmark,
  Plane,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PainPointsSection } from '@/components/marketing/pain-points-section';

const SOLUTIONS = [
  {
    id: 'ecommerce',
    icon: ShoppingBag,
    title: 'E-Commerce & D2C Brands',
    desc: 'Recover abandoned carts automatically, confirm Cash-on-Delivery orders, and send real-time shipping alerts via Shopify & WooCommerce webhooks.',
    outcomes: ['Up to 3x higher cart recovery vs email', 'Automated COD-to-Prepaid nudges', '1-click retargeting on festive offers'],
  },
  {
    id: 'sales',
    icon: TrendingUp,
    title: 'Sales & Lead Generation',
    desc: 'Capture Click-to-WhatsApp Ad leads, qualify prospects with Managed AI & Flow Builder, and manage every opportunity on your Kanban pipeline.',
    outcomes: ['Instant ad lead attribution (ctwa_clid)', 'Automated lead scoring & tagging', 'Deal stages linked to chat threads'],
  },
  {
    id: 'support',
    icon: Headphones,
    title: 'Customer Support Teams',
    desc: 'Deflect repetitive questions 24/7 with Knowledge Base AI, and keep human agents focused with 24-hour SLA timers and internal team notes.',
    outcomes: ['24/7 tier-1 AI resolution', 'Private internal team notes', 'Smart triage: Waiting & Expiring queues'],
  },
  {
    id: 'edtech',
    icon: GraduationCap,
    title: 'EdTech & Coaching',
    desc: 'Automate course inquiries, webinar reminders, fee payment links, and student onboarding journeys on WhatsApp.',
    outcomes: ['Automated webinar & class reminders', 'Instant brochure & syllabus delivery', 'Broadcast updates to enrolled cohorts'],
  },
  {
    id: 'healthcare',
    icon: HeartPulse,
    title: 'Healthcare & Clinics',
    desc: 'Send appointment confirmations, lab report notifications, and follow-up care check-ins securely.',
    outcomes: ['Reduce appointment no-shows', 'Automated prescription & report alerts', 'Role-based staff access control'],
  },
  {
    id: 'realestate',
    icon: Building,
    title: 'Real Estate & Property',
    desc: 'Qualify property buyers by budget and location via interactive WhatsApp lists, then route hot leads straight to agents.',
    outcomes: ['Automated site-visit scheduling', 'Property brochure & video sharing', 'Multi-agent territory assignment'],
  },
  {
    id: 'travel',
    icon: Plane,
    title: 'Travel, Hotels & Restaurants',
    desc: 'Deliver instant booking confirmations, boarding/check-in passes, table reservations, and concierge support on WhatsApp.',
    outcomes: ['Instant itinerary & ticket delivery', 'Automated check-in & feedback flows', '24/7 AI guest concierge'],
  },
  {
    id: 'fintech',
    icon: Landmark,
    title: 'Fintech, Banking & Insurance',
    desc: 'Automate KYC document collection, EMI/premium payment reminders, policy renewals, and instant claim status updates.',
    outcomes: ['Automated renewal & EMI nudges', 'Secure document & ID collection', 'High-trust utility template alerts'],
  },
  {
    id: 'automotive',
    icon: Car,
    title: 'Automotive & Dealerships',
    desc: 'Book test drives via interactive flows, send periodic vehicle service reminders, and notify customers when their car is ready.',
    outcomes: ['1-tap test-drive slot booking', 'Automated service-due reminders', 'Lead routing by showroom location'],
  },
];

export default function SolutionsPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Solutions tailored for every industry &amp; team
          </h1>
          <p className="mt-4 text-base text-muted-foreground">
            See how high-growth businesses across 9+ industries use WaPulse to automate revenue and customer experience on WhatsApp.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.map((sol) => {
            const Icon = sol.icon;
            return (
              <div
                key={sol.id}
                id={sol.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-foreground">{sol.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {sol.desc}
                  </p>
                </div>
                <ul className="mt-5 space-y-2 border-t border-border pt-4 text-xs text-foreground">
                  {sol.outcomes.map((o) => (
                    <li key={o} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            {
              step: 'PLAYBOOK 01 · D2C',
              title: 'Abandoned Cart → Paid Order',
              flow: 'Shopify cart webhook → Approved WhatsApp reminder with payment link → 1-click retarget for unread after 6 hrs.',
            },
            {
              step: 'PLAYBOOK 02 · REAL ESTATE',
              title: 'CTWA Ad → Site Visit Booked',
              flow: 'Meta Ad click captured (ctwa_clid) → Flow asks budget & location → Hot lead assigned to territory agent in Kanban.',
            },
            {
              step: 'PLAYBOOK 03 · EDTECH',
              title: 'Lead Form → Webinar Attendance',
              flow: 'LSQ/HubSpot webhook → Instant brochure + Day-1/Day-3 Drip Sequence → AI handles fee & syllabus questions 24/7.',
            },
          ].map((pb) => (
            <div key={pb.title} className="rounded-2xl border border-primary/20 bg-primary/5 p-6">
              <span className="font-mono text-[11px] font-bold text-primary">{pb.step}</span>
              <h3 className="mt-2 text-base font-bold text-foreground">{pb.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{pb.flow}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-6 text-center sm:grid-cols-4">
          {[
            { val: '98%', label: 'Message Open Rate' },
            { val: '3.2x', label: 'Avg. Cart Recovery Lift' },
            { val: '< 3 min', label: 'First Response with AI' },
            { val: '9+', label: 'Industries Supported' },
          ].map((m) => (
            <div key={m.label}>
              <p className="font-mono text-2xl font-extrabold text-primary sm:text-3xl">{m.val}</p>
              <p className="mt-1 text-xs text-muted-foreground">{m.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 mb-16 flex flex-wrap justify-center gap-3">
          <Link href="/signup">
            <Button size="lg" className="gap-2">
              Start Free Trial
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/book-demo">
            <Button variant="outline" size="lg">
              Talk to Solutions Team
            </Button>
          </Link>
        </div>
      </div>

      <PainPointsSection />
    </div>
  );
}
