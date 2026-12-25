'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ArrowRight,
  Calculator,
  Globe,
  Users,
  Sparkles,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
  CURRENCY_LIST,
  META_TEMPLATE_RATES,
  detectCurrencyFromLocation,
  formatConvertedPrice,
  formatLocalAmount,
  formatUnitRate,
  type CurrencyCode,
} from '@/lib/currency/geo-currency';

interface TierDef {
  id: 'starter' | 'growth' | 'pro' | 'enterprise';
  name: string;
  monthlyUsd: number;
  annualUsd: number;
  includedSeats: number;
  /** Higher on Starter, lower on Pro/Enterprise to incentivize upgrading */
  extraSeatUsd: number;
  includesFlowsAndAi: boolean;
  includesCrmAndAds: boolean;
  desc: string;
  features: string[];
  cta: string;
  popular: boolean;
  badgeText?: string;
}

const TIERS: TierDef[] = [
  {
    id: 'starter',
    name: 'Starter',
    monthlyUsd: 8,
    annualUsd: 6,
    includedSeats: 1,
    extraSeatUsd: 7,
    includesFlowsAndAi: false,
    includesCrmAndAds: false,
    desc: 'Entry plan for solo founders on Official WhatsApp API.',
    features: [
      '1 team seat included',
      '1,500 contacts',
      'Shared Team Inbox 2.0',
      'Broadcast Campaigns',
      'Basic AI Drafts',
    ],
    cta: 'Choose Starter',
    popular: false,
  },
  {
    id: 'growth',
    name: 'Growth',
    monthlyUsd: 24,
    annualUsd: 18,
    includedSeats: 3,
    extraSeatUsd: 5,
    includesFlowsAndAi: true,
    includesCrmAndAds: false,
    desc: 'Startup favorite — 3 seats, Flows & Managed AI included.',
    features: [
      '3 team seats included',
      '15,000 contacts',
      'Broadcasts + 1-Click Retargeting',
      'Visual Flow Builder + Simulator (Free)',
      'Managed AI Auto-Reply + KB (Free)',
    ],
    cta: 'Choose Growth',
    popular: true,
    badgeText: 'Most Popular',
  },
  {
    id: 'pro',
    name: 'Pro',
    monthlyUsd: 45,
    annualUsd: 35,
    includedSeats: 5,
    extraSeatUsd: 4,
    includesFlowsAndAi: true,
    includesCrmAndAds: true,
    desc: 'Best value for growing sales teams & CRM integrations.',
    features: [
      '5 team seats included (lowest per-seat)',
      '50,000 contacts',
      'Universal CRM Webhooks & API (Free)',
      'Click-to-WhatsApp Ads Attribution (Free)',
      'Priority AI & Multi-Agent Routing',
    ],
    cta: 'Choose Pro',
    popular: false,
    badgeText: 'Best Team Value',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyUsd: 99,
    annualUsd: 80,
    includedSeats: 15,
    extraSeatUsd: 3,
    includesFlowsAndAi: true,
    includesCrmAndAds: true,
    desc: 'For high-volume brands & multi-workspace agencies.',
    features: [
      '15 team seats included (lowest seat rate)',
      '500,000+ contacts',
      'Dedicated Super Admin Console',
      'Custom AI model & SLA',
      'Dedicated onboarding engineer',
    ],
    cta: 'Book Enterprise',
    popular: false,
  },
];

const ADDONS = {
  flowsAndAi: { label: 'Flow Builder + Managed AI Auto-Reply', usd: 10 },
  crmAndAds: { label: 'Universal CRM API + CTWA Ads Attribution', usd: 14 },
};

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [teamSeats, setTeamSeats] = useState(1);
  const [addonFlowsAi, setAddonFlowsAi] = useState(false);
  const [addonCrmAds, setAddonCrmAds] = useState(false);
  const [checkoutTier, setCheckoutTier] = useState<TierDef | null>(null);

  const [marketingMsgs, setMarketingMsgs] = useState(5000);
  const [utilityMsgs, setUtilityMsgs] = useState(2000);
  const [authMsgs, setAuthMsgs] = useState(1000);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrency(detectCurrencyFromLocation());
  }, []);

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    try {
      localStorage.setItem('wapulse.currency', next);
    } catch {
      // ignore
    }
  };

  const computeTierTotalUsd = (tier: TierDef) => {
    const base = annual ? tier.annualUsd : tier.monthlyUsd;
    const extraSeats = Math.max(0, teamSeats - tier.includedSeats);
    const seatsCost = extraSeats * tier.extraSeatUsd;
    const flowsCost = addonFlowsAi && !tier.includesFlowsAndAi ? ADDONS.flowsAndAi.usd : 0;
    const crmCost = addonCrmAds && !tier.includesCrmAndAds ? ADDONS.crmAndAds.usd : 0;
    return {
      base,
      extraSeats,
      seatsCost,
      flowsCost,
      crmCost,
      total: base + seatsCost + flowsCost + crmCost,
    };
  };

  const getSmartUpgradeNudge = (tier: TierDef, currentTotal: number): { target: TierDef; savingsUsd: number } | null => {
    const idx = TIERS.findIndex((t) => t.id === tier.id);
    if (idx < 0 || idx >= TIERS.length - 1) return null;
    const nextTier = TIERS[idx + 1];
    const nextCalc = computeTierTotalUsd(nextTier);
    if (nextCalc.total <= currentTotal + 10) {
      return { target: nextTier, savingsUsd: currentTotal - nextCalc.total };
    }
    return null;
  };

  const rates = META_TEMPLATE_RATES[currency];
  const marketingCost = marketingMsgs * rates.marketing;
  const utilityCost = utilityMsgs * rates.utility;
  const authCost = authMsgs * rates.auth;
  const totalMetaCostLocal = marketingCost + utilityCost + authCost;

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Startup-Friendly Pricing — Up to 50% Lower Than Legacy Tools
          </span>
          <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Better quality. Startup-friendly pricing.
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            Higher tiers unlock built-in AI, Flow Builder, CRM APIs, and even lower per-seat pricing—at half the cost of legacy BSPs.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card p-1">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                  !annual ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                  annual ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                )}
              >
                Annual
                <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px]">
                  Save 20%
                </span>
              </button>
            </div>

            <div className="inline-flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <Select
                value={currency}
                onValueChange={(v) => v && handleCurrencyChange(v as CurrencyCode)}
              >
                <SelectTrigger className="h-9 w-44 rounded-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCY_LIST.map((c) => (
                    <SelectItem key={c.code} value={c.code} className="text-xs">
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Interactive Seat + Add-On Configurator */}
          <div className="mx-auto mt-6 grid max-w-3xl gap-4 rounded-2xl border border-border bg-card p-5 text-left sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  Team Seats Needed
                </span>
                <span className="font-mono text-sm font-bold text-primary">
                  {teamSeats} {teamSeats === 1 ? 'seat' : 'seats'}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={25}
                step={1}
                value={teamSeats}
                onChange={(e) => setTeamSeats(Number(e.target.value))}
                className="mt-3 w-full accent-emerald-500"
              />
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Extra seats drop from {formatConvertedPrice(7, currency)} (Starter) down to{' '}
                <strong className="text-primary">{formatConvertedPrice(3, currency)}/seat</strong> on Enterprise.
              </p>
            </div>

            <div className="space-y-2.5 border-t border-border pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              <p className="text-xs font-semibold text-foreground">Need Power Add-Ons?</p>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                <Checkbox
                  checked={addonFlowsAi}
                  onCheckedChange={(v) => setAddonFlowsAi(Boolean(v))}
                />
                <span>
                  {ADDONS.flowsAndAi.label}{' '}
                  <span className="text-muted-foreground">
                    (+{formatConvertedPrice(ADDONS.flowsAndAi.usd, currency)} on Starter · Free on Growth+)
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                <Checkbox
                  checked={addonCrmAds}
                  onCheckedChange={(v) => setAddonCrmAds(Boolean(v))}
                />
                <span>
                  {ADDONS.crmAndAds.label}{' '}
                  <span className="text-muted-foreground">
                    (+{formatConvertedPrice(ADDONS.crmAndAds.usd, currency)} · Free on Pro+)
                  </span>
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Plan Cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((tier) => {
            const calc = computeTierTotalUsd(tier);
            const nudge = getSmartUpgradeNudge(tier, calc.total);

            return (
              <div
                key={tier.id}
                className={cn(
                  'flex flex-col justify-between rounded-2xl border bg-card p-6 transition-all',
                  tier.popular ? 'border-primary shadow-lg shadow-primary/10' : 'border-border',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-foreground">{tier.name}</h2>
                    {tier.badgeText && (
                      <Badge variant={tier.popular ? 'default' : 'secondary'}>
                        {tier.badgeText}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">{tier.desc}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-mono text-3xl font-extrabold text-foreground sm:text-4xl">
                      {formatConvertedPrice(calc.total, currency)}
                    </span>
                    <span className="text-xs text-muted-foreground">/month</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {calc.extraSeats > 0
                      ? `Base + ${calc.extraSeats} extra ${calc.extraSeats === 1 ? 'seat' : 'seats'} (${formatConvertedPrice(tier.extraSeatUsd, currency)}/seat)`
                      : `Includes ${tier.includedSeats} ${tier.includedSeats === 1 ? 'seat' : 'seats'} · +${formatConvertedPrice(tier.extraSeatUsd, currency)}/extra seat`}
                  </p>

                  {nudge && (
                    <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                      <TrendingUp className="mr-1 inline h-3 w-3" />
                      {nudge.savingsUsd > 0
                        ? `Save ${formatConvertedPrice(nudge.savingsUsd, currency)}/mo by switching to ${nudge.target.name}!`
                        : `${nudge.target.name} unlocks more seats & features for almost the same price!`}
                    </div>
                  )}

                  <ul className="mt-5 space-y-2.5">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-foreground">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Button
                    variant={tier.popular ? 'default' : 'outline'}
                    className="w-full gap-1.5"
                    onClick={() => setCheckoutTier(tier)}
                  >
                    {tier.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Meta Conversation Cost Estimator */}
        <div className="mx-auto mt-16 max-w-4xl rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <Calculator className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">
              Meta WhatsApp Template Cost Estimator ({currency})
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Meta bills per delivered template by category and recipient country (Marketing, Utility &amp; Authentication). Service replies inside the 24-hour window are free.
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Marketing ({formatUnitRate(rates.marketing, currency)}/msg)</span>
                <span className="font-mono text-primary">{marketingMsgs.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={0}
                max={50000}
                step={500}
                value={marketingMsgs}
                onChange={(e) => setMarketingMsgs(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-500"
              />
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                Subtotal: {formatLocalAmount(marketingCost, currency)}
              </p>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Utility ({formatUnitRate(rates.utility, currency)}/msg)</span>
                <span className="font-mono text-primary">{utilityMsgs.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={0}
                max={50000}
                step={500}
                value={utilityMsgs}
                onChange={(e) => setUtilityMsgs(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-500"
              />
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                Subtotal: {formatLocalAmount(utilityCost, currency)}
              </p>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Auth / OTP ({formatUnitRate(rates.auth, currency)}/msg)</span>
                <span className="font-mono text-primary">{authMsgs.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={0}
                max={50000}
                step={500}
                value={authMsgs}
                onChange={(e) => setAuthMsgs(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-500"
              />
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                Subtotal: {formatLocalAmount(authCost, currency)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3">
            <span className="text-xs font-medium text-muted-foreground">
              Estimated Meta Template Spend ({currency})
            </span>
            <span className="font-mono text-xl font-bold text-foreground">
              ~{formatLocalAmount(totalMetaCostLocal, currency)}/mo
            </span>
          </div>
        </div>
      </div>

      {/* Checkout & Smart Upgrade Modal */}
      <Dialog open={Boolean(checkoutTier)} onOpenChange={(o) => !o && setCheckoutTier(null)}>
        <DialogContent className="sm:max-w-md">
          {checkoutTier && (() => {
            const calc = computeTierTotalUsd(checkoutTier);
            const nudge = getSmartUpgradeNudge(checkoutTier, calc.total);
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    {checkoutTier.name} Plan Summary
                  </DialogTitle>
                  <DialogDescription>
                    {annual ? 'Annual billing (20% discount applied)' : 'Monthly billing'} · {currency}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 text-xs">
                  <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-4">
                    <div className="flex justify-between">
                      <span>{checkoutTier.name} Base ({checkoutTier.includedSeats} seats)</span>
                      <span className="font-mono font-semibold">
                        {formatConvertedPrice(calc.base, currency)}
                      </span>
                    </div>
                    {calc.extraSeats > 0 && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>{calc.extraSeats} extra seats × {formatConvertedPrice(checkoutTier.extraSeatUsd, currency)}</span>
                        <span className="font-mono">{formatConvertedPrice(calc.seatsCost, currency)}</span>
                      </div>
                    )}
                    {calc.flowsCost > 0 && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>Flow Builder + AI Add-on</span>
                        <span className="font-mono">{formatConvertedPrice(calc.flowsCost, currency)}</span>
                      </div>
                    )}
                    {calc.crmCost > 0 && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>Universal CRM + CTWA Ads Add-on</span>
                        <span className="font-mono">{formatConvertedPrice(calc.crmCost, currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                      <span>Total</span>
                      <span className="font-mono text-primary">
                        {formatConvertedPrice(calc.total, currency)}/mo
                      </span>
                    </div>
                  </div>

                  {nudge && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                      <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                        Smart Upgrade Recommendation: Switch to {nudge.target.name}
                      </p>
                      <p className="mt-0.5 text-emerald-700/80 dark:text-emerald-300/80">
                        Get {nudge.target.includedSeats} included seats + built-in features for{' '}
                        {formatConvertedPrice(computeTierTotalUsd(nudge.target).total, currency)}/mo!
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2 h-7 border-emerald-500/40 text-xs"
                        onClick={() => setCheckoutTier(nudge.target)}
                      >
                        Switch to {nudge.target.name}
                      </Button>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    14-day free trial · Cancel anytime · No credit card required to start
                  </div>

                  <div className="pt-2">
                    <Link href={checkoutTier.id === 'enterprise' ? '/book-demo' : `/signup?plan=${checkoutTier.id}`}>
                      <Button className="w-full gap-1.5">
                        {checkoutTier.id === 'enterprise' ? 'Schedule Enterprise Call' : 'Start 14-Day Free Trial'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
