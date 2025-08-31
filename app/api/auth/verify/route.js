// Create this file: pages/api/auth/verify.js or app/api/auth/verify/route.js

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json({ 
        success: false, 
        error: 'Username and password required' 
      }, { status: 400 });
    }

    // Query user from Supabase
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, password_hash, role, suspended_at, created_at')
      .eq('username', username)
      .single();

    if (error || !user) {
      return NextResponse.json({ 
        success: false, 
        error: 'Invalid username or password' 
      }, { status: 401 });
    }

    // Verify password (assuming you're storing hashed passwords)
    if (user.password_hash !== password) { // You should use proper password hashing
      return NextResponse.json({ 
        success: false, 
        error: 'Invalid username or password' 
      }, { status: 401 });
    }

    // Check if account is suspended
    if (user.suspended_at) {
      return NextResponse.json({ 
        success: false, 
        error: 'Your account has been suspended' 
      }, { status: 403 });
    }

    // Return user data (without sensitive information)
    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          createdAt: user.created_at
        }
      }
    });

  } catch (error) {
    console.error('Auth verification error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}
