-- Create tables if they don't exist

-- User credentials table (already exists but ensuring structure)
CREATE TABLE IF NOT EXISTS user_credentials (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    suspended_at TIMESTAMP WITH TIME ZONE,
    suspension_reason TEXT,
    role TEXT CHECK (role IN ('user', 'vip', 'admin')) DEFAULT 'user',
    vip_expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User current generation table
CREATE TABLE IF NOT EXISTS user_current_generation (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    generations_today INTEGER DEFAULT 0,
    last_generation_date DATE DEFAULT CURRENT_DATE,
    weekly_generations INTEGER DEFAULT 0,
    last_weekly_reset DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User generation history table
CREATE TABLE IF NOT EXISTS user_generation_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    device_name TEXT NOT NULL,
    play_style TEXT NOT NULL,
    experience_level TEXT NOT NULL,
    settings JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User review stats table
CREATE TABLE IF NOT EXISTS user_review_stats (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    total_reviews INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0,
    last_review_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- VIP admin messages table (for VIP-Admin DMs)
CREATE TABLE IF NOT EXISTS vip_admin_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    vip_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    admin_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- VIP code redemptions table
CREATE TABLE IF NOT EXISTS vip_code_redemptions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    redeem_code_id UUID REFERENCES redeem_codes(id) ON DELETE CASCADE,
    redeemed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Role passwords table
CREATE TABLE IF NOT EXISTS role_passwords (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    role_name TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    device_name TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Redeem codes table (already exists but ensuring structure)
CREATE TABLE IF NOT EXISTS redeem_codes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    max_uses INTEGER DEFAULT 1,
    current_uses INTEGER DEFAULT 0,
    duration_days INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- Group chat mutes table
CREATE TABLE IF NOT EXISTS group_chat_mutes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    muted_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    reason TEXT,
    muted_until TIMESTAMP WITH TIME ZONE,
    is_permanent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Group chat messages table (already exists but ensuring structure)
CREATE TABLE IF NOT EXISTS group_chat_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    message TEXT NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Device review stats table
CREATE TABLE IF NOT EXISTS device_review_stats (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    device_name TEXT UNIQUE NOT NULL,
    total_reviews INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0,
    total_generations INTEGER DEFAULT 0,
    last_review_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin review dashboard table
CREATE TABLE IF NOT EXISTS admin_review_dashboard (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    total_users INTEGER DEFAULT 0,
    total_vip_users INTEGER DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    total_generations INTEGER DEFAULT 0,
    active_users_today INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Changelogs table
CREATE TABLE IF NOT EXISTS changelogs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    version TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    changes TEXT[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_published BOOLEAN DEFAULT FALSE
);

-- User daily chat limits table
CREATE TABLE IF NOT EXISTS user_daily_chat_limits (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    messages_today INTEGER DEFAULT 0,
    last_message_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_credentials_user_id ON user_credentials(user_id);
CREATE INDEX IF NOT EXISTS idx_user_current_generation_user_id ON user_current_generation(user_id);
CREATE INDEX IF NOT EXISTS idx_group_chat_messages_created_at ON group_chat_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vip_admin_messages_vip_user_id ON vip_admin_messages(vip_user_id);
CREATE INDEX IF NOT EXISTS idx_vip_admin_messages_admin_user_id ON vip_admin_messages(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_redeem_codes_code ON redeem_codes(code);
CREATE INDEX IF NOT EXISTS idx_changelogs_created_at ON changelogs(created_at DESC);

-- Insert default role passwords (you should change these)
INSERT INTO role_passwords (role_name, password_hash) 
VALUES 
    ('vip', crypt('vip123', gen_salt('bf'))),
    ('admin', crypt('admin123', gen_salt('bf')))
ON CONFLICT (role_name) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE user_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_current_generation ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_generation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE vip_admin_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_daily_chat_limits ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own credentials" ON user_credentials
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own credentials" ON user_credentials
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own generation data" ON user_current_generation
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own generation history" ON user_generation_history
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view group chat messages" ON group_chat_messages
    FOR SELECT USING (NOT is_deleted);

CREATE POLICY "Authenticated users can insert group chat messages" ON group_chat_messages
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "VIP users can view their admin messages" ON vip_admin_messages
    FOR SELECT USING (auth.uid() = vip_user_id OR auth.uid() = admin_user_id);

CREATE POLICY "VIP and admin users can insert messages" ON vip_admin_messages
    FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can view their own chat limits" ON user_daily_chat_limits
    FOR ALL USING (auth.uid() = user_id);
