-- ============================================================
-- 073_enterprise_platform.sql — Billing, Commerce, Analytics,
-- Drip Sequences, Segments, Omnichannel, PWA Push & Hardening
-- ============================================================

-- 1) Billing & Self-Serve Checkout
CREATE TABLE IF NOT EXISTS billing_invoices (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id          uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  provider            text NOT NULL CHECK (provider IN ('stripe', 'razorpay', 'manual')),
  provider_session_id text,
  provider_payment_id text,
  plan_id             text REFERENCES plans(id),
  billing_cycle       text NOT NULL DEFAULT 'annual' CHECK (billing_cycle IN ('monthly', 'annual')),
  seats_added         integer NOT NULL DEFAULT 0,
  currency            text NOT NULL DEFAULT 'USD',
  amount_cents        integer NOT NULL DEFAULT 0,
  status              text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  invoice_url         text,
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_billing_invoices_account ON billing_invoices(account_id, created_at DESC);
ALTER TABLE billing_invoices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS billing_invoices_member_read ON billing_invoices;
CREATE POLICY billing_invoices_member_read ON billing_invoices
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = billing_invoices.account_id AND p.user_id = auth.uid()));

CREATE TABLE IF NOT EXISTS subscription_events (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider          text NOT NULL CHECK (provider IN ('stripe', 'razorpay')),
  provider_event_id text NOT NULL,
  event_type        text NOT NULL,
  processed_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_event_id)
);

ALTER TABLE subscription_events ENABLE ROW LEVEL SECURITY;

-- 2) Postgres-Backed Smart Contact Segments
CREATE TABLE IF NOT EXISTS contact_segments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id  uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  name        text NOT NULL,
  filters     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_segments_account ON contact_segments(account_id, created_at DESC);
ALTER TABLE contact_segments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS contact_segments_member_all ON contact_segments;
CREATE POLICY contact_segments_member_all ON contact_segments
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = contact_segments.account_id AND p.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = contact_segments.account_id AND p.user_id = auth.uid()));

-- 3) Broadcast Short Links & Click Tracking
CREATE TABLE IF NOT EXISTS short_links (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id   uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  slug         text NOT NULL UNIQUE,
  target_url   text NOT NULL,
  broadcast_id uuid REFERENCES broadcasts(id) ON DELETE SET NULL,
  label        text,
  click_count  integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_short_links_account ON short_links(account_id, created_at DESC);
ALTER TABLE short_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS short_links_member_all ON short_links;
CREATE POLICY short_links_member_all ON short_links
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = short_links.account_id AND p.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = short_links.account_id AND p.user_id = auth.uid()));

CREATE TABLE IF NOT EXISTS short_link_clicks (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  link_id    uuid NOT NULL REFERENCES short_links(id) ON DELETE CASCADE,
  user_agent text,
  referrer   text,
  clicked_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE short_link_clicks ENABLE ROW LEVEL SECURITY;

-- 4) Multi-Day Drip Sequences
CREATE TABLE IF NOT EXISTS drip_sequences (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id  uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  name        text NOT NULL,
  description text,
  status      text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_drip_sequences_account ON drip_sequences(account_id, created_at DESC);
ALTER TABLE drip_sequences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS drip_sequences_member_all ON drip_sequences;
CREATE POLICY drip_sequences_member_all ON drip_sequences
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = drip_sequences.account_id AND p.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = drip_sequences.account_id AND p.user_id = auth.uid()));

CREATE TABLE IF NOT EXISTS drip_sequence_steps (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sequence_id   uuid NOT NULL REFERENCES drip_sequences(id) ON DELETE CASCADE,
  step_order    integer NOT NULL DEFAULT 1,
  delay_hours   integer NOT NULL DEFAULT 24,
  template_name text NOT NULL,
  language      text NOT NULL DEFAULT 'en',
  body_preview  text,
  created_at    timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE drip_sequence_steps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS drip_steps_member_all ON drip_sequence_steps;
CREATE POLICY drip_steps_member_all ON drip_sequence_steps
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM drip_sequences s
      JOIN profiles p ON p.account_id = s.account_id
      WHERE s.id = drip_sequence_steps.sequence_id AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM drip_sequences s
      JOIN profiles p ON p.account_id = s.account_id
      WHERE s.id = drip_sequence_steps.sequence_id AND p.user_id = auth.uid()
    )
  );

-- 5) WhatsApp Commerce Product Catalog
CREATE TABLE IF NOT EXISTS catalog_products (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id       uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  retailer_id      text NOT NULL,
  name             text NOT NULL,
  description      text,
  price_cents      integer NOT NULL DEFAULT 0,
  currency         text NOT NULL DEFAULT 'INR',
  image_url        text,
  product_url      text,
  availability     text NOT NULL DEFAULT 'in stock' CHECK (availability IN ('in stock', 'out of stock')),
  meta_product_id  text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (account_id, retailer_id)
);

CREATE INDEX IF NOT EXISTS idx_catalog_products_account ON catalog_products(account_id, created_at DESC);
ALTER TABLE catalog_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS catalog_products_member_all ON catalog_products;
CREATE POLICY catalog_products_member_all ON catalog_products
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = catalog_products.account_id AND p.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = catalog_products.account_id AND p.user_id = auth.uid()));

-- 6) Omnichannel Connections (Instagram, Messenger, Web Chat)
CREATE TABLE IF NOT EXISTS channel_connections (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id     uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  channel        text NOT NULL CHECK (channel IN ('instagram', 'messenger', 'webchat')),
  display_name   text,
  external_id    text,
  widget_config  jsonb NOT NULL DEFAULT '{}'::jsonb,
  status         text NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'pending')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (account_id, channel)
);

ALTER TABLE channel_connections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS channel_connections_member_all ON channel_connections;
CREATE POLICY channel_connections_member_all ON channel_connections
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = channel_connections.account_id AND p.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = channel_connections.account_id AND p.user_id = auth.uid()));

-- 7) PWA Web Push Subscriptions
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id  uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint    text NOT NULL UNIQUE,
  p256dh      text NOT NULL,
  auth        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS push_subscriptions_self_all ON push_subscriptions;
CREATE POLICY push_subscriptions_self_all ON push_subscriptions
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 8) Audit Logs & Webhook Dead-Letter Queue
CREATE TABLE IF NOT EXISTS audit_logs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id     uuid REFERENCES accounts(id) ON DELETE SET NULL,
  actor_user_id  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action         text NOT NULL,
  target_type    text,
  target_id      text,
  metadata       jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS audit_logs_member_read ON audit_logs;
CREATE POLICY audit_logs_member_read ON audit_logs
  FOR SELECT TO authenticated
  USING (
    account_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM profiles p WHERE p.account_id = audit_logs.account_id AND p.user_id = auth.uid())
  );

CREATE TABLE IF NOT EXISTS webhook_dead_letters (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id    uuid REFERENCES accounts(id) ON DELETE SET NULL,
  provider      text NOT NULL,
  event_type    text NOT NULL,
  payload       jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_message text NOT NULL,
  attempts      integer NOT NULL DEFAULT 1,
  status        text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'retried', 'resolved')),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhook_dlq_status ON webhook_dead_letters(status, created_at DESC);
ALTER TABLE webhook_dead_letters ENABLE ROW LEVEL SECURITY;
