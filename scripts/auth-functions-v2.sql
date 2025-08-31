-- Create the authentication functions

-- Function to authenticate user
CREATE OR REPLACE FUNCTION authenticate_user(p_username TEXT, p_password TEXT)
RETURNS TABLE(
  id UUID,
  username TEXT,
  role TEXT,
  vip_expires_at TIMESTAMPTZ,
  suspended_at TIMESTAMPTZ,
  suspension_reason TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.username,
    u.role::TEXT,
    u.vip_expires_at,
    u.suspended_at,
    u.suspension_reason
  FROM users u
  WHERE u.username = p_username 
    AND u.password_hash = crypt(p_password, u.password_hash)
    AND u.suspended_at IS NULL;
END;
$$;

-- Function to create new user
CREATE OR REPLACE FUNCTION create_user(p_username TEXT, p_password TEXT)
RETURNS TABLE(
  id UUID,
  username TEXT,
  role TEXT,
  vip_expires_at TIMESTAMPTZ,
  suspended_at TIMESTAMPTZ,
  suspension_reason TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_user_id UUID;
BEGIN
  -- Check if username already exists
  IF EXISTS (SELECT 1 FROM users WHERE username = p_username) THEN
    RAISE EXCEPTION 'Username already exists';
  END IF;

  -- Insert new user
  INSERT INTO users (username, password_hash, role)
  VALUES (p_username, crypt(p_password, gen_salt('bf')), 'user')
  RETURNING users.id INTO new_user_id;

  -- Create generation tracking record
  INSERT INTO user_current_generation (user_id)
  VALUES (new_user_id);

  -- Return user data
  RETURN QUERY
  SELECT 
    u.id,
    u.username,
    u.role::TEXT,
    u.vip_expires_at,
    u.suspended_at,
    u.suspension_reason
  FROM users u
  WHERE u.id = new_user_id;
END;
$$;

-- Function to authenticate admin
CREATE OR REPLACE FUNCTION authenticate_admin(p_admin_key TEXT)
RETURNS TABLE(
  id UUID,
  username TEXT,
  role TEXT,
  vip_expires_at TIMESTAMPTZ,
  suspended_at TIMESTAMPTZ,
  suspension_reason TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  admin_user_id UUID;
BEGIN
  -- Check admin key
  IF NOT EXISTS (
    SELECT 1 FROM admin_settings 
    WHERE setting_key = 'admin_password' 
      AND setting_value = p_admin_key
  ) THEN
    RAISE EXCEPTION 'Invalid admin key';
  END IF;

  -- Get or create admin user
  SELECT id INTO admin_user_id
  FROM users 
  WHERE role = 'admin' 
  LIMIT 1;

  -- If no admin user exists, create one
  IF admin_user_id IS NULL THEN
    INSERT INTO users (username, password_hash, role)
    VALUES ('admin', crypt('admin', gen_salt('bf')), 'admin')
    RETURNING id INTO admin_user_id;

    -- Create generation tracking record
    INSERT INTO user_current_generation (user_id)
    VALUES (admin_user_id);
  END IF;

  -- Return admin user data
  RETURN QUERY
  SELECT 
    u.id,
    u.username,
    u.role::TEXT,
    u.vip_expires_at,
    u.suspended_at,
    u.suspension_reason
  FROM users u
  WHERE u.id = admin_user_id;
END;
$$;

-- Function to update admin password
CREATE OR REPLACE FUNCTION update_admin_password(p_new_password TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE admin_settings 
  SET setting_value = p_new_password, updated_at = NOW()
  WHERE setting_key = 'admin_password';
  
  IF NOT FOUND THEN
    INSERT INTO admin_settings (setting_key, setting_value)
    VALUES ('admin_password', p_new_password);
  END IF;
  
  RETURN TRUE;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION authenticate_user(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION create_user(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION authenticate_admin(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION update_admin_password(TEXT) TO authenticated;
