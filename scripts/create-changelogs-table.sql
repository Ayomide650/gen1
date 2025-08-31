CREATE TABLE IF NOT EXISTS changelogs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  version TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  changes TEXT[] NOT NULL DEFAULT '{}', -- Array of text for individual changes
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Optional: Add RLS policy if needed, assuming public access for reading changelogs
ALTER TABLE changelogs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON changelogs
  FOR SELECT USING (TRUE);

-- For admin to insert/update/delete
CREATE POLICY "Admins can manage changelogs" ON changelogs
  FOR ALL USING (auth.uid() IN (SELECT id FROM users WHERE role = 'admin')) WITH CHECK (auth.uid() IN (SELECT id FROM users WHERE role = 'admin'));
