-- ============================================================
-- 072_sync_startup_pricing.sql — Align DB plans with /pricing
-- ============================================================

INSERT INTO plans (
  id, name, price_monthly_cents, price_annual_cents,
  max_agents, max_contacts, max_monthly_messages,
  ai_enabled, flows_enabled, sort_order
)
VALUES
  ('starter', 'Starter', 800, 600, 1, 1500, 5000, true, false, 1),
  ('growth', 'Growth', 2400, 1800, 3, 15000, 25000, true, true, 2),
  ('pro', 'Pro', 4500, 3500, 5, 50000, 100000, true, true, 3),
  ('enterprise', 'Enterprise', 9900, 8000, 15, 500000, 1000000, true, true, 4)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price_monthly_cents = EXCLUDED.price_monthly_cents,
  price_annual_cents = EXCLUDED.price_annual_cents,
  max_agents = EXCLUDED.max_agents,
  max_contacts = EXCLUDED.max_contacts,
  max_monthly_messages = EXCLUDED.max_monthly_messages,
  ai_enabled = EXCLUDED.ai_enabled,
  flows_enabled = EXCLUDED.flows_enabled,
  sort_order = EXCLUDED.sort_order;
