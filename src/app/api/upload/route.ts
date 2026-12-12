import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { isAdminRequest } from '@/utils/adminAuth';
import { nextEventMediaOrder } from '@/utils/eventMedia';
import { sanitizeArticleFolder } from '@/utils/articleStorage';
import { MEMBER_IMAGE_EXTENSIONS, removeExistingMemberImages } from '@/utils/memberImages';

const MAX_MEMBER_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_EVENT_MEDIA_BYTES = 100 * 1024 * 1024;
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/png': '.png',
  'image/x-png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'image/bmp': '.bmp',
  'image/x-ms-bmp': '.bmp',
  'image/svg+xml': '.svg',
};
const EVENT_MEDIA_EXTENSIONS: Record<string, string> = {
  ...IMAGE_EXTENSIONS,
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'video/ogg': '.ogv',
  'video/x-m4v': '.m4v',
};
const MEMBER_IMAGE_FILE_EXTENSIONS = new Set<string>(MEMBER_IMAGE_EXTENSIONS);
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
    const type = (formData.get('type') as string) || 'member'; // 'member' | 'event' | 'quiz' | 'article'
    const targetId =
      (formData.get('targetId') as string) ||
      (formData.get('folder') as string) ||
      String(Date.now());

    if (!uploadedFile || typeof uploadedFile === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    const file = uploadedFile;
    if (!['member', 'event', 'quiz', 'article'].includes(type)) {
      return NextResponse.json({ error: 'Invalid upload type' }, { status: 400 });
    }

    const imageExtensions: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
    };
    const audioExtensions: Record<string, string> = {
      'audio/mpeg': '.mp3',
      'audio/mp3': '.mp3',
      'audio/wav': '.wav',
      'audio/x-wav': '.wav',
      'audio/ogg': '.ogg',
      'audio/webm': '.webm',
      'video/webm': '.webm',
      'audio/mp4': '.m4a',
      'audio/x-m4a': '.m4a',
    };
    const videoExtensions: Record<string, string> = {
      'video/mp4': '.mp4',
      'video/webm': '.webm',
      'video/quicktime': '.mov',
      'video/ogg': '.ogv',
      'video/x-m4v': '.m4v',
    };

    const mimeBase = (file.type || '').split(';')[0].trim().toLowerCase();
    const isMemberUpload = type === 'member';
    const isImage = Boolean(imageExtensions[mimeBase]) || (isMemberUpload && MEMBER_IMAGE_FILE_EXTENSIONS.has(path.extname(file.name).toLowerCase()));
    const isVideo = (type === 'article' || type === 'event' || type === 'quiz') && Boolean(videoExtensions[mimeBase] || ['.mp4', '.m4v', '.webm', '.mov', '.ogv'].includes(path.extname(file.name).toLowerCase()));
    const isAudio = (type === 'quiz' || type === 'article') && !isVideo && Boolean(audioExtensions[mimeBase]);

    if (isMemberUpload) {
      if (file.size <= 0 || file.size > MAX_MEMBER_IMAGE_BYTES) {
        return NextResponse.json({ error: 'Member photos must be 5 MB or smaller' }, { status: 413 });
      }
      const ext = path.extname(file.name).toLowerCase() || IMAGE_EXTENSIONS[mimeBase] || '';
      const resolvedExt = MEMBER_IMAGE_FILE_EXTENSIONS.has(ext) ? ext : (IMAGE_EXTENSIONS[mimeBase] || '');
      if (!MEMBER_IMAGE_FILE_EXTENSIONS.has(resolvedExt)) {
        return NextResponse.json(
          { error: 'Upload a JPEG, PNG, WebP, GIF, AVIF, BMP, or SVG image' },
          { status: 415 }
        );
      }
    } else if (type === 'event') {
      if (file.size <= 0 || file.size > MAX_EVENT_MEDIA_BYTES) {
        return NextResponse.json({ error: 'Event photos and videos must be 100 MB or smaller' }, { status: 413 });
      }
      const ext = EVENT_MEDIA_EXTENSIONS[mimeBase] || path.extname(file.name).toLowerCase();
      if (!EVENT_MEDIA_FILE_EXTENSIONS.has(ext)) {
        return NextResponse.json({ error: 'Upload a JPEG, PNG, WebP, MP4, M4V, WebM, MOV, or OGV file' }, { status: 415 });
      }
    } else {
      if (!isImage && !isAudio && !isVideo) {
        return NextResponse.json(
          {
            error:
              type === 'article'
                ? 'Upload a valid image, audio (MP3, WAV, OGG, WebM, M4A), or video (MP4, WebM, MOV, OGV) file'
                : 'Upload a valid image (JPEG, PNG, WebP, GIF) or audio/voice file (MP3, WAV, OGG, WebM, M4A)',
          },
          { status: 415 }
        );
      }
      const maxBytes = isVideo ? 50 * 1024 * 1024 : isAudio ? 15 * 1024 * 1024 : 8 * 1024 * 1024;
      if (file.size <= 0 || file.size > maxBytes) {
        return NextResponse.json(
          {
            error: isVideo
              ? 'Video files must be 50 MB or smaller'
              : isAudio
              ? 'Audio files must be 15 MB or smaller'
              : 'Images must be 8 MB or smaller',
          },
          { status: 413 }
        );
      }
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (type === 'member') {
      const membersDir = path.join(process.cwd(), 'src', 'assets', 'members');
      if (!fs.existsSync(membersDir)) {
        fs.mkdirSync(membersDir, { recursive: true });
      }
      if (!/^\d{1,8}$/.test(targetId)) {
        return NextResponse.json({ error: 'Invalid member identifier' }, { status: 400 });
      }
      const rawExt = path.extname(file.name).toLowerCase();
      const ext = MEMBER_IMAGE_FILE_EXTENSIONS.has(rawExt) ? rawExt : (IMAGE_EXTENSIONS[mimeBase] || '.jpg');
      removeExistingMemberImages(targetId);
      const fileName = `${targetId}${ext}`;
      const filePath = path.join(membersDir, fileName);
      fs.writeFileSync(filePath, buffer);

      return NextResponse.json({
        success: true,
        url: `/assets/members/${fileName}?t=${Date.now()}`,
      });
    } else if (type === 'quiz') {
      const safeFolder = targetId.replace(/[^a-zA-Z0-9_-]/g, '_') || 'general';
      const quizDir = path.join(process.cwd(), 'src', 'assets', 'quizzes', safeFolder);
      if (!fs.existsSync(quizDir)) {
        fs.mkdirSync(quizDir, { recursive: true });
      }
      const ext = isVideo
        ? (videoExtensions[mimeBase] || path.extname(file.name).toLowerCase())
        : isAudio
        ? audioExtensions[mimeBase]
        : imageExtensions[mimeBase];
      const prefix = isVideo ? 'vid' : isAudio ? 'voice' : 'img';
      const fileName = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${ext}`;
      const filePath = path.join(quizDir, fileName);
      fs.writeFileSync(filePath, buffer);

      return NextResponse.json({
        success: true,
        mediaType: isVideo ? 'video' : isAudio ? 'audio' : 'image',
        url: `/assets/quizzes/${safeFolder}/${fileName}`,
      });
    } else if (type === 'article') {
      const safeFolder = sanitizeArticleFolder(targetId, `article-${Date.now()}`);
      const articleDir = path.join(process.cwd(), 'src', 'assets', 'articles', safeFolder);
      if (!fs.existsSync(articleDir)) {
        fs.mkdirSync(articleDir, { recursive: true });
      }
      const ext = isVideo
        ? videoExtensions[mimeBase]
        : isAudio
        ? audioExtensions[mimeBase]
        : imageExtensions[mimeBase];
      const origBase = path.basename(file.name || `media_${Date.now()}`, path.extname(file.name || ''))
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 60) || `media_${Date.now()}`;
      let fileName = `${origBase}${ext}`;
      if (fs.existsSync(path.join(articleDir, fileName))) {
        fileName = `${origBase}_${Date.now()}${ext}`;
      }
      const filePath = path.join(articleDir, fileName);
      fs.writeFileSync(filePath, buffer);

      return NextResponse.json({
        success: true,
        folder: safeFolder,
        filename: fileName,
        url: `/assets/articles/${safeFolder}/${fileName}`,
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
      const ext = EVENT_MEDIA_EXTENSIONS[mimeBase] || path.extname(file.name).toLowerCase();
      const fileName = `archive-${String(order).padStart(6, '0')}-${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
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
