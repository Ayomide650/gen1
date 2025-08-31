import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { deviceDatabase } from '../../../data/deviceDatabase';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface DeviceInfo {
  screenSize: number;
  refreshRate: number;
  touchSamplingRate: number;
  processorScore: number;
  gpuScore: number;
  releaseYear: number;
}

const calculateFreeSensitivity = (device: DeviceInfo, playstyle: string) => {
  const base = {
    camera: Math.round((device.touchSamplingRate / 10) + (device.processorScore / 5)),
    ads: Math.round((device.touchSamplingRate / 15) + (device.processorScore / 8)),
    fire: Math.round(device.refreshRate / 2),
    gyro: Math.round(device.screenSize * 10)
  };
  
  return base;
};

const calculateVipSensitivity = (device: DeviceInfo, playstyle: string) => {
  const multipliers: Record<string, any> = {
    Balanced: { camera: 1.0, ads: 1.0, fire: 1.0, gyro: 1.0 },
    Aggressive: { camera: 1.2, ads: 1.1, fire: 1.3, gyro: 0.9 },
    Precise: { camera: 0.8, ads: 0.9, fire: 0.8, gyro: 1.2 },
    Defensive: { camera: 0.9, ads: 1.1, fire: 0.9, gyro: 1.1 }
  };

  const mult = multipliers[playstyle] || multipliers.Balanced;
  
  return {
    camera: Math.round(((device.touchSamplingRate / 8) + (device.processorScore / 4)) * mult.camera),
    ads: Math.round(((device.touchSamplingRate / 12) + (device.processorScore / 6)) * mult.ads),
    fire: Math.round((device.refreshRate / 1.8) * mult.fire),
    gyro: Math.round((device.screenSize * 12) * mult.gyro)
  };
};

const calculateCODMSensitivity = (device: DeviceInfo, fingers: string, playstyle: string) => {
  const fingerMultipliers: Record<string, any> = {
    '2f': { base: 1.0 },
    '3f': { base: 1.1 },
    '4f': { base: 1.2 },
    '4f+': { base: 1.3 }
  };

  const playstyleMultipliers: Record<string, any> = {
    Balanced: { camera: 1.0, ads: 1.0 },
    Aggressive: { camera: 1.3, ads: 1.2 },
    Precise: { camera: 0.7, ads: 0.8 },
    Defensive: { camera: 0.9, ads: 1.2 }
  };

  const fingerMult = fingerMultipliers[fingers]?.base || 1.0;
  const styleMult = playstyleMultipliers[playstyle] || playstyleMultipliers.Balanced;
  
  const baseCamera = Math.round(((device.touchSamplingRate / 10) + (device.processorScore / 5)) * fingerMult * styleMult.camera);
  const baseAds = Math.round(((device.touchSamplingRate / 15) + (device.processorScore / 8)) * fingerMult * styleMult.ads);
  
  return {
    camera: baseCamera,
    ads: baseAds,
    hipfire: Math.round(baseCamera * 0.8),
    scope: Math.round(baseAds * 0.9)
  };
};

export async function POST(request: NextRequest) {
  try {
    const { username, password, game, device, playstyle, fingers } = await request.json();

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, password_hash, role, suspended_at')
      .eq('username', username)
      .single();

    if (error || !user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (user.password_hash !== password) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (user.suspended_at) {
      return NextResponse.json({ error: 'Account suspended' }, { status: 403 });
    }

    if (!game || !device || !playstyle) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const deviceInfo = deviceDatabase[device as keyof typeof deviceDatabase];
    if (!deviceInfo) {
      return NextResponse.json({ error: 'Device not found' }, { status: 404 });
    }

    const isVip = user.role === 'vip' || user.role === 'admin';
    let sensitivity;

    if (game === 'freefire') {
      if (isVip) {
        sensitivity = calculateVipSensitivity(deviceInfo, playstyle);
      } else {
        if (playstyle !== 'Balanced') {
          return NextResponse.json({ error: 'Free users can only use Balanced playstyle' }, { status: 403 });
        }
        sensitivity = calculateFreeSensitivity(deviceInfo, playstyle);
      }
    } else if (game === 'codm') {
      if (!fingers) {
        return NextResponse.json({ error: 'Fingers parameter required for CODM' }, { status: 400 });
      }
      
      if (!isVip && playstyle !== 'Balanced') {
        return NextResponse.json({ error: 'Free users can only use Balanced playstyle' }, { status: 403 });
      }
      
      sensitivity = calculateCODMSensitivity(deviceInfo, fingers, playstyle);
    } else {
      return NextResponse.json({ error: 'Invalid game' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: {
        sensitivity,
        user: {
          username: user.username,
          role: user.role
        },
        game,
        device,
        playstyle,
        ...(fingers && { fingers })
      }
    });

  } catch (error) {
    console.error('Sensitivity API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
