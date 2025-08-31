-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS user_daily_chat_limits CASCADE;
DROP TABLE IF EXISTS vip_admin_messages CASCADE;
DROP TABLE IF EXISTS vip_code_redemptions CASCADE;
DROP TABLE IF EXISTS group_chat_messages CASCADE;
DROP TABLE IF EXISTS user_generation_history CASCADE;
DROP TABLE IF EXISTS user_current_generation CASCADE;
DROP TABLE IF EXISTS user_credentials CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS admin_settings CASCADE;

-- Create users table (username-based authentication)
CREATE TABLE users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK (role IN ('user', 'vip', 'admin')) DEFAULT 'user',
    vip_expires_at TIMESTAMP WITH TIME ZONE,
    suspended_at TIMESTAMP WITH TIME ZONE,
    suspension_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create admin settings table for changeable passwords
CREATE TABLE admin_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    setting_key TEXT UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User current generation table
CREATE TABLE user_current_generation (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    generations_today INTEGER DEFAULT 0,
    last_generation_date DATE DEFAULT CURRENT_DATE,
    weekly_generations INTEGER DEFAULT 0,
    last_weekly_reset DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User generation history table
CREATE TABLE user_generation_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    device_name TEXT NOT NULL,
    play_style TEXT NOT NULL,
    experience_level TEXT NOT NULL,
    settings JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Group chat messages table
CREATE TABLE group_chat_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    message TEXT NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Redeem codes table
CREATE TABLE redeem_codes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    max_uses INTEGER DEFAULT 1,
    current_uses INTEGER DEFAULT 0,
    duration_days INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- VIP code redemptions table
CREATE TABLE vip_code_redemptions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    redeem_code_id UUID REFERENCES redeem_codes(id) ON DELETE CASCADE,
    redeemed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- User daily chat limits table
CREATE TABLE user_daily_chat_limits (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    messages_today INTEGER DEFAULT 0,
    last_message_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Changelogs table
CREATE TABLE changelogs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    version TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    changes TEXT[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_published BOOLEAN DEFAULT FALSE
);

-- Create indexes for better performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_user_current_generation_user_id ON user_current_generation(user_id);
CREATE INDEX idx_group_chat_messages_created_at ON group_chat_messages(created_at DESC);
CREATE INDEX idx_redeem_codes_code ON redeem_codes(code);
CREATE INDEX idx_changelogs_created_at ON changelogs(created_at DESC);

-- Insert admin password setting (you can change this later in admin panel)
INSERT INTO admin_settings (setting_key, setting_value, description) 
VALUES ('admin_password', crypt('ahmed@ibmk', gen_salt('bf')), 'Admin login password');

-- Insert a default admin user (optional)
INSERT INTO users (username, password_hash, role) 
VALUES ('admin', crypt('ahmed@ibmk', gen_salt('bf')), 'admin');

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_current_generation ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_generation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_daily_chat_limits ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own data" ON users
    FOR SELECT USING (id = current_setting('app.current_user_id')::uuid);

CREATE POLICY "Users can update their own data" ON users
    FOR UPDATE USING (id = current_setting('app.current_user_id')::uuid);

CREATE POLICY "Users can view their own generation data" ON user_current_generation
    FOR ALL USING (user_id = current_setting('app.current_user_id')::uuid);

CREATE POLICY "Users can view their own generation history" ON user_generation_history
    FOR ALL USING (user_id = current_setting('app.current_user_id')::uuid);

CREATE POLICY "Anyone can view group chat messages" ON group_chat_messages
    FOR SELECT USING (NOT is_deleted);

CREATE POLICY "Authenticated users can insert group chat messages" ON group_chat_messages
    FOR INSERT WITH CHECK (user_id = current_setting('app.current_user_id')::uuid);

CREATE POLICY "Users can view their own chat limits" ON user_daily_chat_limits
    FOR ALL USING (user_id = current_setting('app.current_user_id')::uuid);
