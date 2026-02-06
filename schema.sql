-- Tradielock Database Schema
-- Run this in the Supabase SQL Editor

-- Helper function (may already exist from content manager)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Tradies table
CREATE TABLE IF NOT EXISTS tradielock_tradies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  pin TEXT NOT NULL,
  business_name TEXT NOT NULL,
  trade TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  location TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_tradielock_tradies_pin ON tradielock_tradies(pin);

ALTER TABLE tradielock_tradies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all access for tradielock_tradies" ON tradielock_tradies FOR ALL USING (true);

CREATE TRIGGER update_tradielock_tradies_updated_at
  BEFORE UPDATE ON tradielock_tradies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Leads table
CREATE TABLE IF NOT EXISTS tradielock_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  suburb TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'NSW',
  description TEXT NOT NULL,
  urgency TEXT DEFAULT 'Standard',
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  full_address TEXT NOT NULL,
  job_notes TEXT,
  price_cents INTEGER NOT NULL DEFAULT 3000,
  is_sold BOOLEAN NOT NULL DEFAULT false,
  sold_to_tradie_id UUID REFERENCES tradielock_tradies(id),
  sold_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tradielock_leads_is_sold ON tradielock_leads(is_sold);
CREATE INDEX IF NOT EXISTS idx_tradielock_leads_sold_to ON tradielock_leads(sold_to_tradie_id);

ALTER TABLE tradielock_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all access for tradielock_leads" ON tradielock_leads FOR ALL USING (true);

CREATE TRIGGER update_tradielock_leads_updated_at
  BEFORE UPDATE ON tradielock_leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Purchases table
CREATE TABLE IF NOT EXISTS tradielock_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tradie_id UUID NOT NULL REFERENCES tradielock_tradies(id),
  lead_id UUID NOT NULL REFERENCES tradielock_leads(id),
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  purchased_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tradielock_purchases_tradie ON tradielock_purchases(tradie_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_tradielock_purchases_lead ON tradielock_purchases(lead_id);

ALTER TABLE tradielock_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all access for tradielock_purchases" ON tradielock_purchases FOR ALL USING (true);
