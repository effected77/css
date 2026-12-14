import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';
import { listEventMedia, saveEventMediaOrder } from '@/utils/eventMedia';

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
      return NextResponse.json({ success: true, message: 'Media deleted successfully' });
    } else {
      return NextResponse.json({ error: 'File not found on disk' }, { status: 404 });
    }
  } catch (error) {
    console.error('Error deleting event media:', error);
    return NextResponse.json({ error: 'Failed to delete media' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const rawFolder = typeof body.folder === 'string' ? body.folder.trim() : '';
    const order = Array.isArray(body.order) ? body.order : null;

    if (!rawFolder || !order) {
      return NextResponse.json({ error: 'Folder and order array are required' }, { status: 400 });
    }

    const safeFolder = rawFolder.replace(/[^a-zA-Z0-9_-]/g, '_');
    const assetsDir = path.resolve(process.cwd(), 'src', 'assets');
    const folderPath = path.resolve(assetsDir, safeFolder);
    const rel = path.relative(assetsDir, folderPath);
    if (!rel || rel.startsWith(`..${path.sep}`) || rel === '..' || path.isAbsolute(rel)) {
      return NextResponse.json({ error: 'Invalid folder path' }, { status: 403 });
    }

    if (!fs.existsSync(folderPath)) {
      return NextResponse.json({ error: 'Event media folder not found' }, { status: 404 });
    }

    saveEventMediaOrder(folderPath, order);
    const images = listEventMedia(folderPath).map((file) => `/assets/${safeFolder}/${file}`);

    return NextResponse.json({ success: true, images });
  } catch (error) {
    console.error('Error reordering event media:', error);
    return NextResponse.json({ error: 'Failed to reorder event media' }, { status: 500 });
  }
}
