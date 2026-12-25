-- ============================================================
-- 071_platform_admin.sql — Super Admin Console & SaaS Plans
-- ============================================================

CREATE TABLE IF NOT EXISTS platform_admins (
  user_id    uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform_admins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS platform_admins_self_select ON platform_admins;
CREATE POLICY platform_admins_self_select
  ON platform_admins
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE TABLE IF NOT EXISTS plans (
  id                   text PRIMARY KEY,
  name                 text NOT NULL,
  price_monthly_cents  integer NOT NULL DEFAULT 0,
  price_annual_cents   integer NOT NULL DEFAULT 0,
  max_agents           integer NOT NULL DEFAULT 2,
  max_contacts         integer NOT NULL DEFAULT 1000,
  max_monthly_messages integer NOT NULL DEFAULT 5000,
  ai_enabled           boolean NOT NULL DEFAULT true,
  flows_enabled        boolean NOT NULL DEFAULT true,
  sort_order           integer NOT NULL DEFAULT 0,
  created_at           timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS plans_read_all ON plans;
CREATE POLICY plans_read_all
  ON plans
  FOR SELECT
  TO authenticated, anon
  USING (true);

INSERT INTO plans (id, name, price_monthly_cents, price_annual_cents, max_agents, max_contacts, max_monthly_messages, ai_enabled, flows_enabled, sort_order)
VALUES
  ('starter', 'Starter', 0, 0, 2, 1000, 2500, true, false, 1),
  ('growth', 'Growth', 4900, 3900, 5, 10000, 25000, true, true, 2),
  ('pro', 'Pro', 9900, 7900, 15, 50000, 100000, true, true, 3),
  ('enterprise', 'Enterprise', 24900, 19900, 100, 500000, 1000000, true, true, 4)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS account_subscriptions (
  account_id     uuid PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  plan_id        text NOT NULL REFERENCES plans(id) DEFAULT 'starter',
  status         text NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'suspended')),
  trial_ends_at  timestamptz DEFAULT (now() + interval '14 days'),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE account_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS account_subscriptions_member_read ON account_subscriptions;
CREATE POLICY account_subscriptions_member_read
  ON account_subscriptions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.account_id = account_subscriptions.account_id
        AND p.user_id = auth.uid()
    )
  );

-- Seed subscription rows for any existing accounts
INSERT INTO account_subscriptions (account_id, plan_id, status)
SELECT id, 'pro', 'trialing' FROM accounts
ON CONFLICT (account_id) DO NOTHING;

-- Seed demo@meracrm.com as initial platform admin if present
INSERT INTO platform_admins (user_id)
SELECT id FROM auth.users WHERE email = 'demo@meracrm.com'
ON CONFLICT (user_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS demo_requests (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  email           text NOT NULL,
  company         text,
  phone           text,
  monthly_volume  text,
  notes           text,
  status          text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted')),
  created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE demo_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS demo_requests_anon_insert ON demo_requests;
CREATE POLICY demo_requests_anon_insert
  ON demo_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
