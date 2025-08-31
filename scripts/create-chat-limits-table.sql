-- Create user_daily_chat_limits table
CREATE TABLE IF NOT EXISTS user_daily_chat_limits (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    messages_today INTEGER DEFAULT 0,
    last_message_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create unique constraint on user_id
ALTER TABLE user_daily_chat_limits 
ADD CONSTRAINT unique_user_chat_limit UNIQUE (user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_chat_limits_user_id ON user_daily_chat_limits(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_limits_date ON user_daily_chat_limits(last_message_date);

-- Enable RLS
ALTER TABLE user_daily_chat_limits ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage their own chat limits" ON user_daily_chat_limits
    FOR ALL USING (true);
