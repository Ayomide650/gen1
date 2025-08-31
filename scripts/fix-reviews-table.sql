-- Drop existing reviews table if it exists
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS device_review_stats CASCADE;
DROP TABLE IF EXISTS user_review_stats CASCADE;

-- Create reviews table with proper structure
CREATE TABLE IF NOT EXISTS reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    username VARCHAR(50) NOT NULL,
    device_id VARCHAR(100),
    device_name TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    review_text TEXT,
    comment TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    helpful_count INTEGER DEFAULT 0,
    reported_count INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create device review stats table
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

-- Create user review stats table
CREATE TABLE IF NOT EXISTS user_review_stats (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    total_reviews INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0,
    last_review_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_review_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_review_stats ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Anyone can view reviews" ON reviews
    FOR SELECT USING (true);

CREATE POLICY "Users can insert reviews" ON reviews
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own reviews" ON reviews
    FOR UPDATE USING (true);

CREATE POLICY "Anyone can view device stats" ON device_review_stats
    FOR SELECT USING (true);

CREATE POLICY "Allow insert/update device stats" ON device_review_stats
    FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Anyone can view user stats" ON user_review_stats
    FOR SELECT USING (true);

CREATE POLICY "Allow insert/update user stats" ON user_review_stats
    FOR ALL USING (true) WITH CHECK (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_device_name ON reviews(device_name);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status);
CREATE INDEX IF NOT EXISTS idx_device_review_stats_device_name ON device_review_stats(device_name);
CREATE INDEX IF NOT EXISTS idx_user_review_stats_user_id ON user_review_stats(user_id);

-- Create RPC function to insert reviews
CREATE OR REPLACE FUNCTION insert_review(
    p_user_id UUID,
    p_username VARCHAR(50),
    p_device_name TEXT,
    p_rating INTEGER,
    p_comment TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
    new_review_id UUID;
    result JSON;
BEGIN
    -- Validate input
    IF p_rating < 1 OR p_rating > 5 THEN
        RETURN json_build_object('success', false, 'error', 'Rating must be between 1 and 5');
    END IF;
    
    IF LENGTH(p_device_name) = 0 THEN
        RETURN json_build_object('success', false, 'error', 'Device name is required');
    END IF;
    
    -- Insert the review
    INSERT INTO reviews (user_id, username, device_name, rating, comment, status)
    VALUES (p_user_id, p_username, p_device_name, p_rating, p_comment, 'approved')
    RETURNING id INTO new_review_id;
    
    -- Update device stats
    INSERT INTO device_review_stats (device_name, total_reviews, average_rating, last_review_date)
    VALUES (p_device_name, 1, p_rating, NOW())
    ON CONFLICT (device_name) DO UPDATE SET
        total_reviews = device_review_stats.total_reviews + 1,
        average_rating = (device_review_stats.average_rating * device_review_stats.total_reviews + p_rating) / (device_review_stats.total_reviews + 1),
        last_review_date = NOW(),
        updated_at = NOW();
    
    -- Update user stats
    INSERT INTO user_review_stats (user_id, total_reviews, average_rating, last_review_date)
    VALUES (p_user_id, 1, p_rating, NOW())
    ON CONFLICT (user_id) DO UPDATE SET
        total_reviews = user_review_stats.total_reviews + 1,
        average_rating = (user_review_stats.average_rating * user_review_stats.total_reviews + p_rating) / (user_review_stats.total_reviews + 1),
        last_review_date = NOW(),
        updated_at = NOW();
    
    -- Return success response
    RETURN json_build_object(
        'success', true, 
        'review_id', new_review_id,
        'message', 'Review submitted successfully'
    );
    
EXCEPTION WHEN OTHERS THEN
    RETURN json_build_object('success', false, 'error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create updated_at triggers
CREATE TRIGGER update_reviews_updated_at 
    BEFORE UPDATE ON reviews 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_device_review_stats_updated_at 
    BEFORE UPDATE ON device_review_stats 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_review_stats_updated_at 
    BEFORE UPDATE ON user_review_stats 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
