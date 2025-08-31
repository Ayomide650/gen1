-- Function to authenticate user
CREATE OR REPLACE FUNCTION authenticate_user(p_username TEXT, p_password TEXT)
RETURNS TABLE(
    id UUID,
    username TEXT,
    role TEXT,
    vip_expires_at TIMESTAMP WITH TIME ZONE,
    suspended_at TIMESTAMP WITH TIME ZONE,
    suspension_reason TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT u.id, u.username, u.role, u.vip_expires_at, u.suspended_at, u.suspension_reason
    FROM users u
    WHERE u.username = p_username 
    AND u.password_hash = crypt(p_password, u.password_hash);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create new user
CREATE OR REPLACE FUNCTION create_user(p_username TEXT, p_password TEXT)
RETURNS TABLE(
    id UUID,
    username TEXT,
    role TEXT,
    vip_expires_at TIMESTAMP WITH TIME ZONE,
    suspended_at TIMESTAMP WITH TIME ZONE,
    suspension_reason TEXT
) AS $$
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

    -- Create generation record
    INSERT INTO user_current_generation (user_id, generations_today, weekly_generations)
    VALUES (new_user_id, 0, 0);

    -- Return user data
    RETURN QUERY
    SELECT u.id, u.username, u.role, u.vip_expires_at, u.suspended_at, u.suspension_reason
    FROM users u
    WHERE u.id = new_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to authenticate admin with key
CREATE OR REPLACE FUNCTION authenticate_admin(p_admin_key TEXT)
RETURNS TABLE(
    id UUID,
    username TEXT,
    role TEXT,
    vip_expires_at TIMESTAMP WITH TIME ZONE,
    suspended_at TIMESTAMP WITH TIME ZONE,
    suspension_reason TEXT
) AS $$
BEGIN
    -- Check if admin key matches
    IF NOT EXISTS (
        SELECT 1 FROM admin_settings 
        WHERE setting_key = 'admin_password' 
        AND setting_value = crypt(p_admin_key, setting_value)
    ) THEN
        RAISE EXCEPTION 'Invalid admin key';
    END IF;

    -- Return admin user (create if doesn't exist)
    IF NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin' LIMIT 1) THEN
        INSERT INTO users (username, password_hash, role)
        VALUES ('admin', crypt(p_admin_key, gen_salt('bf')), 'admin');
    END IF;

    RETURN QUERY
    SELECT u.id, u.username, u.role, u.vip_expires_at, u.suspended_at, u.suspension_reason
    FROM users u
    WHERE u.role = 'admin'
    LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to set current user for RLS
CREATE OR REPLACE FUNCTION set_current_user(user_id UUID)
RETURNS VOID AS $$
BEGIN
    PERFORM set_config('app.current_user_id', user_id::text, true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clear current user
CREATE OR REPLACE FUNCTION clear_current_user()
RETURNS VOID AS $$
BEGIN
    PERFORM set_config('app.current_user_id', '', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update admin password
CREATE OR REPLACE FUNCTION update_admin_password(p_new_password TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE admin_settings 
    SET setting_value = crypt(p_new_password, gen_salt('bf')),
        updated_at = NOW()
    WHERE setting_key = 'admin_password';
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
