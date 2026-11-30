import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const type = (formData.get('type') as string) || 'member'; // 'member' | 'event'
    const targetId = (formData.get('targetId') as string) || String(Date.now());

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    if (!['member', 'event'].includes(type)) {
      return NextResponse.json({ error: 'Invalid upload type' }, { status: 400 });
    }
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Images must be 5 MB or smaller' }, { status: 413 });
    }
    const imageExtensions: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
    };
    if (!imageExtensions[file.type]) {
      return NextResponse.json({ error: 'Upload a JPEG, PNG, or WebP image' }, { status: 415 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (type === 'member') {
      const membersDir = path.join(process.cwd(), 'public', 'images', 'members');
      if (!fs.existsSync(membersDir)) {
        fs.mkdirSync(membersDir, { recursive: true });
      }
      if (!/^\d{1,8}$/.test(targetId)) {
        return NextResponse.json({ error: 'Invalid member identifier' }, { status: 400 });
      }
      const fileName = `${targetId}${imageExtensions[file.type]}`;
      const filePath = path.join(membersDir, fileName);
      fs.writeFileSync(filePath, buffer);

      return NextResponse.json({
        success: true,
        url: `/images/members/${fileName}?t=${Date.now()}`,
      });
    } else {
      // Event image upload
      const safeFolder = targetId.replace(/[^a-zA-Z0-9_-]/g, '_');
      const eventDir = path.join(process.cwd(), 'src', 'assets', safeFolder);
      if (!fs.existsSync(eventDir)) {
        fs.mkdirSync(eventDir, { recursive: true });
      }
      const ext = imageExtensions[file.type];
      const fileName = `cover_${Date.now()}${ext}`;
      const filePath = path.join(eventDir, fileName);
      fs.writeFileSync(filePath, buffer);

      return NextResponse.json({
        success: true,
        folder: safeFolder,
        url: `/assets/${safeFolder}/${fileName}`,
      });
    }
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
  }
}
