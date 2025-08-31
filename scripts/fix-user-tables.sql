-- Ensure users table exists with proper structure
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'vip', 'admin')),
  suspended_at TIMESTAMP WITH TIME ZONE,
  suspension_reason TEXT,
  vip_expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure user_credentials table exists (for backward compatibility)
CREATE TABLE IF NOT EXISTS user_credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  suspended_at TIMESTAMP WITH TIME ZONE,
  suspension_reason TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'vip', 'admin')),
  vip_expires_at TIMESTAMP WITH TIME ZONE,
  generations_today INTEGER DEFAULT 0,
  last_generation_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_current_generation table for tracking generations
CREATE TABLE IF NOT EXISTS user_current_generation (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  generations_today INTEGER DEFAULT 0,
  last_generation_date TIMESTAMP WITH TIME ZONE,
  weekly_generations INTEGER DEFAULT 0,
  last_weekly_reset TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_current_generation ENABLE ROW LEVEL SECURITY;

-- Create policies for users table
CREATE POLICY "Allow reading users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow inserting users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow updating users" ON users FOR UPDATE USING (true);

-- Create policies for user_credentials table
CREATE POLICY "Allow reading user_credentials" ON user_credentials FOR SELECT USING (true);
CREATE POLICY "Allow inserting user_credentials" ON user_credentials FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow updating user_credentials" ON user_credentials FOR UPDATE USING (true);

-- Create policies for user_current_generation table
CREATE POLICY "Allow reading user_current_generation" ON user_current_generation FOR SELECT USING (true);
CREATE POLICY "Allow inserting user_current_generation" ON user_current_generation FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow updating user_current_generation" ON user_current_generation FOR UPDATE USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_user_credentials_username ON user_credentials(username);
CREATE INDEX IF NOT EXISTS idx_user_credentials_user_id ON user_credentials(user_id);
CREATE INDEX IF NOT EXISTS idx_user_current_generation_user_id ON user_current_generation(user_id);
