'use client';

import { useEffect, useState } from 'react';
import {
  Clock,
  CreditCard,
  Globe,
  Link2,
  Loader2,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlanGate } from '@/components/auth/plan-gate';

interface Product {
  id: string;
  retailer_id: string;
  name: string;
  price_cents: number;
  currency: string;
  availability: string;
}

interface ShortLink {
  id: string;
  slug: string;
  target_url: string;
  label: string | null;
  click_count: number;
}

interface DripSequence {
  id: string;
  name: string;
  status: string;
}

export default function CommercePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [drips, setDrips] = useState<DripSequence[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [sku, setSku] = useState('');
  const [prodName, setProdName] = useState('');
  const [price, setPrice] = useState('499');

  const [linkUrl, setLinkUrl] = useState('');
  const [linkLabel, setLinkLabel] = useState('');

  const [dripName, setDripName] = useState('');
  const [dripTemplate, setDripTemplate] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, lRes, dRes] = await Promise.all([
        fetch('/api/commerce/products'),
        fetch('/api/links'),
        fetch('/api/drips'),
      ]);
      if (pRes.ok) setProducts(((await pRes.json()) as { products?: Product[] }).products ?? []);
      if (lRes.ok) setLinks(((await lRes.json()) as { links?: ShortLink[] }).links ?? []);
      if (dRes.ok) setDrips(((await dRes.json()) as { sequences?: DripSequence[] }).sequences ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch('/api/commerce/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        retailer_id: sku,
        name: prodName,
        price_cents: Math.round(Number(price) * 100),
        currency: 'INR',
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMsg(json.error ?? 'Failed to save product');
      return;
    }
    setSku('');
    setProdName('');
    setStatusMsg('Product added to catalog.');
    void loadAll();
  };

  const createShortLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch('/api/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target_url: linkUrl, label: linkLabel }),
    });
    const json = (await res.json()) as { short_url?: string; error?: string };
    if (!res.ok) {
      setStatusMsg(json.error ?? 'Failed to create short link');
      return;
    }
    setLinkUrl('');
    setLinkLabel('');
    setStatusMsg(`Created tracking link: ${json.short_url}`);
    void loadAll();
  };

  const createDrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch('/api/drips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: dripName,
        steps: dripTemplate ? [{ delay_hours: 24, template_name: dripTemplate }] : [],
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMsg(json.error ?? 'Failed to create sequence');
      return;
    }
    setDripName('');
    setDripTemplate('');
    setStatusMsg('Drip sequence created.');
    void loadAll();
  };

  return (
    <PlanGate
      feature="flows"
      requiredPlan="Growth"
      title="Commerce, Short Links & Drip Sequences"
      description="Upgrade to Growth or higher to unlock WhatsApp product catalogs, trackable broadcast short links, and multi-day drip sequences."
    >
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Commerce, Tracking & Drip Hub
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage WhatsApp catalog products, trackable broadcast links, multi-day drip sequences, and omnichannel widgets.
          </p>
        </div>

        {statusMsg && (
          <div className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm text-foreground">
            {statusMsg}
          </div>
        )}

        {loading ? (
          <div className="flex h-36 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Catalog */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <ShoppingBag className="h-4 w-4 text-primary" />
                WhatsApp Catalog ({products.length})
              </div>
              <form onSubmit={addProduct} className="grid gap-2 sm:grid-cols-3">
                <Input placeholder="SKU" value={sku} onChange={(e) => setSku(e.target.value)} required />
                <Input placeholder="Product name" value={prodName} onChange={(e) => setProdName(e.target.value)} required />
                <Input placeholder="Price (INR)" type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
                <Button type="submit" size="sm" className="sm:col-span-3">
                  <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Product
                </Button>
              </form>
              <div className="space-y-1.5 text-xs">
                {products.map((p) => (
                  <div key={p.id} className="flex justify-between rounded-md border border-border/60 px-3 py-2">
                    <span className="font-medium">{p.name} ({p.retailer_id})</span>
                    <span>{p.currency} {(p.price_cents / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Short Links */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Link2 className="h-4 w-4 text-primary" />
                Broadcast Click Tracking Links ({links.length})
              </div>
              <form onSubmit={createShortLink} className="grid gap-2 sm:grid-cols-2">
                <Input placeholder="https://yourstore.com/offer" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} required />
                <Input placeholder="Label (e.g. Diwali Sale)" value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} />
                <Button type="submit" size="sm" className="sm:col-span-2">
                  <Plus className="mr-1.5 h-3.5 w-3.5" /> Create Trackable Link
                </Button>
              </form>
              <div className="space-y-1.5 text-xs">
                {links.map((l) => (
                  <div key={l.id} className="flex justify-between rounded-md border border-border/60 px-3 py-2">
                    <span className="truncate font-mono">/r/{l.slug} — {l.label || l.target_url}</span>
                    <span className="font-semibold text-primary">{l.click_count} clicks</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Drip Sequences */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Clock className="h-4 w-4 text-primary" />
                Multi-Day Drip Sequences ({drips.length})
              </div>
              <form onSubmit={createDrip} className="grid gap-2 sm:grid-cols-2">
                <Input placeholder="Sequence name" value={dripName} onChange={(e) => setDripName(e.target.value)} required />
                <Input placeholder="Day-1 template name" value={dripTemplate} onChange={(e) => setDripTemplate(e.target.value)} />
                <Button type="submit" size="sm" className="sm:col-span-2">
                  <Plus className="mr-1.5 h-3.5 w-3.5" /> Create Drip Sequence
                </Button>
              </form>
              <div className="space-y-1.5 text-xs">
                {drips.map((d) => (
                  <div key={d.id} className="flex justify-between rounded-md border border-border/60 px-3 py-2">
                    <span className="font-medium">{d.name}</span>
                    <span className="uppercase text-muted-foreground">{d.status}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Omnichannel Widget Embed */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Globe className="h-4 w-4 text-primary" />
                Embeddable Web Chat Widget
              </div>
              <p className="text-xs text-muted-foreground">
                Paste this snippet before <code className="rounded bg-muted px-1">&lt;/body&gt;</code> on any website to launch a floating WhatsApp widget.
              </p>
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-[11px] font-mono text-foreground">
{`<script src="https://yourdomain.com/embed/wapulse-chat.js"
  data-account="your-workspace"
  data-phone="919876543210"
  data-color="#10b981"
  data-greeting="Hi! How can we help?"
  async></script>`}
              </pre>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CreditCard className="h-3.5 w-3.5 text-primary" />
                Payment links API live at <code className="rounded bg-muted px-1">/api/commerce/payment-link</code>
              </div>
            </div>
          </div>
        )}
      </div>
    </PlanGate>
  );
}
