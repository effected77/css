import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { isAdminRequest } from '@/utils/adminAuth';
import { nextEventMediaOrder } from '@/utils/eventMedia';

const MAX_MEMBER_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_EVENT_MEDIA_BYTES = 100 * 1024 * 1024;
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};
const EVENT_MEDIA_EXTENSIONS: Record<string, string> = {
  ...IMAGE_EXTENSIONS,
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'video/ogg': '.ogv',
  'video/x-m4v': '.m4v',
};
const MEMBER_IMAGE_FILE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const EVENT_MEDIA_FILE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.mp4',
  '.webm',
  '.mov',
  '.ogv',
  '.m4v',
]);

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const requestSize = Number(request.headers.get('content-length'));
    if (Number.isFinite(requestSize) && requestSize > MAX_EVENT_MEDIA_BYTES + 1024 * 1024) {
      return NextResponse.json({ error: 'Archive photos and videos must be 100 MB or smaller' }, { status: 413 });
    }

    const formData = await request.formData();
    const uploadedFile = formData.get('file');
    const type = (formData.get('type') as string) || 'member'; // 'member' | 'event'
    const targetId = (formData.get('targetId') as string) || String(Date.now());

    if (!uploadedFile || typeof uploadedFile === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    const file = uploadedFile;
    if (!['member', 'event'].includes(type)) {
      return NextResponse.json({ error: 'Invalid upload type' }, { status: 400 });
    }
    const isMemberUpload = type === 'member';
    const maxFileSize = isMemberUpload ? MAX_MEMBER_IMAGE_BYTES : MAX_EVENT_MEDIA_BYTES;
    if (file.size <= 0 || file.size > maxFileSize) {
      return NextResponse.json(
        { error: isMemberUpload ? 'Member photos must be 5 MB or smaller' : 'Event photos and videos must be 100 MB or smaller' },
        { status: 413 }
      );
    }

    const allowedExtensions = isMemberUpload ? MEMBER_IMAGE_FILE_EXTENSIONS : EVENT_MEDIA_FILE_EXTENSIONS;
    const extension =
      (isMemberUpload ? IMAGE_EXTENSIONS[file.type] : EVENT_MEDIA_EXTENSIONS[file.type]) ||
      path.extname(file.name).toLowerCase();
    if (!allowedExtensions.has(extension)) {
      return NextResponse.json(
        { error: isMemberUpload ? 'Upload a JPEG, PNG, or WebP image' : 'Upload a JPEG, PNG, WebP, MP4, M4V, WebM, MOV, or OGV file' },
        { status: 415 }
      );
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
      const fileName = `${targetId}${extension}`;
      const filePath = path.join(membersDir, fileName);
      fs.writeFileSync(filePath, buffer);

      return NextResponse.json({
        success: true,
        url: `/images/members/${fileName}?t=${Date.now()}`,
      });
    } else {
      // Event archive media is named with a persistent order so folder scans
      // keep the order of files selected in the Windows picker.
      const safeFolder = targetId.replace(/[^a-zA-Z0-9_-]/g, '_');
      const eventDir = path.join(process.cwd(), 'src', 'assets', safeFolder);
      if (!fs.existsSync(eventDir)) {
        fs.mkdirSync(eventDir, { recursive: true });
      }
      const order = nextEventMediaOrder(eventDir);
      const fileName = `archive-${String(order).padStart(6, '0')}-${Date.now()}-${randomUUID().slice(0, 8)}${extension}`;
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
    return NextResponse.json({ error: 'Failed to upload media' }, { status: 500 });
  }
}
