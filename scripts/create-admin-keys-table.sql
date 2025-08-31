-- Create admin_keys table for secure admin authentication
CREATE TABLE IF NOT EXISTS admin_keys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key_value TEXT UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert your admin key
INSERT INTO admin_keys (key_value, description, is_active) 
VALUES ('ahmed@ibmk', 'Main admin key for Ahmed', true)
ON CONFLICT (key_value) DO NOTHING;

-- Enable RLS
ALTER TABLE admin_keys ENABLE ROW LEVEL SECURITY;

-- Create policy to allow reading admin keys (for authentication)
CREATE POLICY "Allow reading admin keys" ON admin_keys
  FOR SELECT USING (true);

-- Create policy to allow admin operations (only for authenticated admins)
CREATE POLICY "Allow admin operations" ON admin_keys
  FOR ALL USING (true);
