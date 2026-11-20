-- Migration: 20260537_pickup_slots_live_status_and_tags.sql
-- Additive updates for:
-- 1. Pickup time slots & scheduled orders
-- 2. Ready status & realtime replication for orders
-- 3. Password reset token management
-- 4. Dietary and allergen tags for menu items

-- 1. Cafeteria Pickup Slot configuration
ALTER TABLE cafeterias
  ADD COLUMN IF NOT EXISTS pickup_slots_enabled boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS opening_time time DEFAULT '08:00',
  ADD COLUMN IF NOT EXISTS closing_time time DEFAULT '18:00',
  ADD COLUMN IF NOT EXISTS slot_duration_minutes integer DEFAULT 15,
  ADD COLUMN IF NOT EXISTS max_orders_per_slot integer DEFAULT 10;

-- 2. Orders table additions: pickup slot, scheduled date, and 'ready' status
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS pickup_slot text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS pickup_date date DEFAULT CURRENT_DATE;

ALTER TABLE orders
  DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE orders
  ADD CONSTRAINT orders_status_check
  CHECK (status IN ('pending', 'processing', 'ready', 'completed', 'cancelled'));

-- Realtime publication for orders table (for student live tracking)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE orders;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END $$;

-- 3. Password resets table for secure token-based forgot password
CREATE TABLE IF NOT EXISTS password_resets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('student', 'cafeteria', 'admin')),
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  used boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_password_resets_lookup
  ON password_resets (token_hash, used, expires_at);

ALTER TABLE password_resets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS password_resets_select ON password_resets;
DROP POLICY IF EXISTS password_resets_insert ON password_resets;
DROP POLICY IF EXISTS password_resets_update ON password_resets;

CREATE POLICY password_resets_select ON password_resets FOR SELECT USING (true);
CREATE POLICY password_resets_insert ON password_resets FOR INSERT WITH CHECK (true);
CREATE POLICY password_resets_update ON password_resets FOR UPDATE USING (true);

-- 4. Dietary & Allergen tags for menu items
ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS dietary_tags text[] DEFAULT '{}';

CREATE INDEX IF NOT EXISTS idx_menu_items_dietary_tags
  ON menu_items USING GIN (dietary_tags);
