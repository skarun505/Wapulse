'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function BookDemoPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [monthlyVolume, setMonthlyVolume] = useState('5,000 - 25,000');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          company,
          phone,
          monthly_volume: monthlyVolume,
          notes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to submit demo request');
        return;
      }
      setSubmitted(true);
      toast.success('Demo request received!');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Live Product Walkthrough
          </span>
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground">
            See WaPulse in action with our team
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Get a personalized 20-minute walkthrough of Team Inbox 2.0, Broadcast Retargeting, Visual Flow Builder, and Zero-Key Managed AI.
          </p>
          <ul className="space-y-3 text-sm text-foreground">
            {[
              'WhatsApp Business Cloud API onboarding guidance',
              'Custom chatbot flow & Shopify/Razorpay integration review',
              'Volume pricing & agency multi-workspace options',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
            Prefer to try it right now?{' '}
            <Link href="/signup" className="font-semibold text-primary hover:underline">
              Start your free 14-day trial
            </Link>{' '}
            in under 2 minutes.
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          {submitted ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-foreground">
                We&apos;ve received your request!
              </h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Our team will reach out to <strong>{email}</strong> shortly. You can also explore the platform right away.
              </p>
              <Link href="/signup" className="mt-6">
                <Button>Create Free Account</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-lg font-bold text-foreground">Request a Demo</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="demo-name">Full Name *</Label>
                  <Input
                    id="demo-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Sharma"
                  />
                </div>
                <div>
                  <Label htmlFor="demo-email">Work Email *</Label>
                  <Input
                    id="demo-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya@company.com"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="demo-company">Company Name</Label>
                  <Input
                    id="demo-company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme D2C"
                  />
                </div>
                <div>
                  <Label htmlFor="demo-phone">WhatsApp Number</Label>
                  <Input
                    id="demo-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="demo-vol">Estimated Monthly Messages</Label>
                <Input
                  id="demo-vol"
                  value={monthlyVolume}
                  onChange={(e) => setMonthlyVolume(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="demo-notes">What would you like to automate?</Label>
                <Textarea
                  id="demo-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Broadcasts, AI support bot, Shopify abandoned cart..."
                />
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Book Demo
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* 20-Minute Call Agenda */}
      <div className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-foreground">What happens on the 20-minute call?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Zero hard selling—just a tailored walkthrough for your WhatsApp volume and CRM stack.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            {[
              ['0–5 min', 'Use-Case Discovery', 'Map your sales, support, or D2C automation goals.'],
              ['5–12 min', 'Live Product Tour', 'Inbox 2.0, Flows, Managed AI, Commerce & Short Links.'],
              ['12–17 min', 'CRM & API Integration', 'Show how to connect LSQ, Zoho, HubSpot, or Shopify.'],
              ['17–20 min', 'Pricing & Go-Live Plan', 'Estimate exact Meta template costs and timeline.'],
            ].map(([time, title, desc]) => (
              <div key={title} className="rounded-xl border border-border/70 bg-muted/30 p-4">
                <span className="font-mono text-xs font-bold text-primary">{time}</span>
                <p className="mt-1.5 text-sm font-semibold text-foreground">{title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
