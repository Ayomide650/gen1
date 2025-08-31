-- Ensure group_chat_messages table exists with proper structure
CREATE TABLE IF NOT EXISTS group_chat_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  username TEXT NOT NULL,
  message TEXT NOT NULL,
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE group_chat_messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow reading messages" ON group_chat_messages;
DROP POLICY IF EXISTS "Allow inserting messages" ON group_chat_messages;
DROP POLICY IF EXISTS "Allow updating own messages" ON group_chat_messages;

-- Create policies for chat messages
CREATE POLICY "Allow reading messages" ON group_chat_messages
  FOR SELECT USING (NOT is_deleted);

CREATE POLICY "Allow inserting messages" ON group_chat_messages
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow updating own messages" ON group_chat_messages
  FOR UPDATE USING (true);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_group_chat_messages_created_at ON group_chat_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_group_chat_messages_user_id ON group_chat_messages(user_id);
