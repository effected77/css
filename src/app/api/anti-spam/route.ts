import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/utils/adminAuth';
import {
  getAntiSpamSettings,
  saveAntiSpamSettings,
  readAndPruneAntiSpamRecords,
  clearAntiSpamRecords,
} from '@/utils/antiSpam';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const settings = getAntiSpamSettings();
  const records = readAndPruneAntiSpamRecords(settings);
  return NextResponse.json({
    settings,
    stats: {
      cookie_records_count: records.cookie_records.length,
      ip_records_count: records.ip_records.length,
    },
  });
}

export async function PUT(request: Request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const updated = saveAntiSpamSettings(body);
    const records = readAndPruneAntiSpamRecords(updated);
    return NextResponse.json({
      success: true,
      settings: updated,
      stats: {
        cookie_records_count: records.cookie_records.length,
        ip_records_count: records.ip_records.length,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to save anti-spam settings' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  clearAntiSpamRecords();
  return NextResponse.json({
    success: true,
    stats: { cookie_records_count: 0, ip_records_count: 0 },
  });
}
