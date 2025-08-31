import { NextRequest, NextResponse } from 'next/server';
import { deviceDatabase } from '../../../../data/deviceDatabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json({ error: 'Query parameter required' }, { status: 400 });
    }

    const lowercaseQuery = query.toLowerCase();
    const matchingDevices = Object.keys(deviceDatabase)
      .filter(device => device.toLowerCase().includes(lowercaseQuery))
      .slice(0, 10)
      .map(deviceName => ({
        name: deviceName,
        info: deviceDatabase[deviceName as keyof typeof deviceDatabase]
      }));

    return NextResponse.json({
      success: true,
      devices: matchingDevices,
      total: matchingDevices.length
    });

  } catch (error) {
    console.error('Device search API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { devices } = await request.json();

    if (!Array.isArray(devices)) {
      return NextResponse.json({ error: 'Devices array required' }, { status: 400 });
    }

    const deviceDetails = devices.map(deviceName => {
      const info = deviceDatabase[deviceName as keyof typeof deviceDatabase];
      return info ? { name: deviceName, info } : null;
    }).filter(Boolean);

    return NextResponse.json({
      success: true,
      devices: deviceDetails
    });

  } catch (error) {
    console.error('Device details API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
