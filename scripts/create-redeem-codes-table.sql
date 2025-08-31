-- Create redeem_codes table if it doesn't exist
CREATE TABLE IF NOT EXISTS redeem_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  max_uses INTEGER DEFAULT 1,
  current_uses INTEGER DEFAULT 0,
  duration_days INTEGER DEFAULT 30,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN DEFAULT true
);

-- Enable Row Level Security
ALTER TABLE redeem_codes ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow all operations on redeem_codes" ON redeem_codes;
DROP POLICY IF EXISTS "Allow read access to redeem_codes" ON redeem_codes;
DROP POLICY IF EXISTS "Allow admin access to redeem_codes" ON redeem_codes;

-- Create policies that allow all operations (since we're handling auth in the app)
CREATE POLICY "Allow all operations on redeem_codes" ON redeem_codes
  FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_redeem_codes_code ON redeem_codes(code);
CREATE INDEX IF NOT EXISTS idx_redeem_codes_active ON redeem_codes(is_active);
CREATE INDEX IF NOT EXISTS idx_redeem_codes_expires ON redeem_codes(expires_at);
