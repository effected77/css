import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';

export async function DELETE(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { searchParams } = new URL(request.url);
    let imagePath = searchParams.get('path');

    if (!imagePath) {
      const body = await request.json().catch(() => ({}));
      imagePath = body.imagePath || body.path;
    }

    if (!imagePath) {
      return NextResponse.json({ error: 'Image path is required' }, { status: 400 });
    }

    // Clean imagePath: e.g. /assets/welcome_day_2024_11_04/detailed.jpg or /api/assets/...
    let relative = imagePath.replace(/^\/?(api\/)?assets\//, '');
    const fullPath = path.join(process.cwd(), 'src', 'assets', relative);

    // Security check: ensure path is within src/assets
    const assetsDir = path.join(process.cwd(), 'src', 'assets');
    if (!fullPath.startsWith(assetsDir)) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 403 });
    }

    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return NextResponse.json({ success: true, message: 'Image deleted successfully' });
    } else {
      return NextResponse.json({ error: 'File not found on disk' }, { status: 404 });
    }
  } catch (error) {
    console.error('Error deleting event image:', error);
    return NextResponse.json({ error: 'Failed to delete image' }, { status: 500 });
  }
}
