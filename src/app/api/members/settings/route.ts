import { NextResponse } from 'next/server';
import { getMembersSettings, saveMembersSettings } from '@/utils/membersSettings';
import { isAdminRequest } from '@/utils/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const settings = getMembersSettings();
  return NextResponse.json(settings, {
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}

export async function PUT(request: Request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const current = getMembersSettings();
    const nextConfirmed =
      typeof body.members_confirmed === 'boolean'
        ? body.members_confirmed
        : !current.members_confirmed;

    const updated = { members_confirmed: nextConfirmed };
    saveMembersSettings(updated);
    return NextResponse.json({ success: true, ...updated });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to update members settings' },
      { status: 500 }
    );
  }
}
