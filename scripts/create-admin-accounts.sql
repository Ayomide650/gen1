-- Create admin accounts with default passwords
-- First, ensure the users table exists with proper structure
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'vip', 'admin')),
    generations_today INTEGER DEFAULT 0,
    last_generation_date TIMESTAMP WITH TIME ZONE,
    vip_expires_at TIMESTAMP WITH TIME ZONE,
    suspended_at TIMESTAMP WITH TIME ZONE,
    suspension_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow all operations on users" ON users
    FOR ALL USING (true) WITH CHECK (true);

-- Create user_current_generation table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_current_generation (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    generations_today INTEGER DEFAULT 0,
    last_generation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    weekly_generations INTEGER DEFAULT 0,
    last_weekly_reset TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for user_current_generation
ALTER TABLE user_current_generation ENABLE ROW LEVEL SECURITY;

-- Create policies for user_current_generation
CREATE POLICY "Allow all operations on user_current_generation" ON user_current_generation
    FOR ALL USING (true) WITH CHECK (true);

-- Function to hash passwords (simple base64 encoding for demo)
CREATE OR REPLACE FUNCTION hash_password(password TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN encode(digest(password || 'salt_sensi_gen_2024', 'sha256'), 'base64');
END;
$$ LANGUAGE plpgsql;

-- Insert admin accounts if they don't exist
INSERT INTO users (username, password_hash, role)
VALUES 
    ('Firekid846', hash_password('ahmed@ibmk'), 'admin'),
    ('Wotax', hash_password('ultigerios'), 'admin')
ON CONFLICT (username) DO UPDATE SET
    password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role,
    updated_at = NOW();

-- Create user_current_generation entries for admin accounts
INSERT INTO user_current_generation (user_id)
SELECT id FROM users WHERE username IN ('Firekid846', 'Wotax')
ON CONFLICT (user_id) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_user_current_generation_user_id ON user_current_generation(user_id);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_current_generation_updated_at 
    BEFORE UPDATE ON user_current_generation 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
