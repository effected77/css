import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const type = (formData.get('type') as string) || 'member'; // 'member' | 'event' | 'quiz' | 'article'
    const targetId =
      (formData.get('targetId') as string) ||
      (formData.get('folder') as string) ||
      String(Date.now());

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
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
    };

    const mimeBase = (file.type || '').split(';')[0].trim().toLowerCase();
    const isImage = Boolean(imageExtensions[mimeBase]);
    const isVideo = type === 'article' && Boolean(videoExtensions[mimeBase]);
    const isAudio = (type === 'quiz' || type === 'article') && !isVideo && Boolean(audioExtensions[mimeBase]);

    if (!isImage && !isAudio && !isVideo) {
      return NextResponse.json(
        {
          error:
            type === 'article'
              ? 'Upload a valid image, audio (MP3, WAV, OGG, WebM, M4A), or video (MP4, WebM, MOV, OGV) file'
              : type === 'quiz'
              ? 'Upload a valid image (JPEG, PNG, WebP, GIF) or audio/voice file (MP3, WAV, OGG, WebM, M4A)'
              : 'Upload a JPEG, PNG, WebP, or GIF image',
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
      const fileName = `${targetId}${imageExtensions[mimeBase]}`;
      const filePath = path.join(membersDir, fileName);
      fs.writeFileSync(filePath, buffer);

      return NextResponse.json({
        success: true,
        url: `/images/members/${fileName}?t=${Date.now()}`,
      });
    } else if (type === 'quiz') {
      const safeFolder = targetId.replace(/[^a-zA-Z0-9_-]/g, '_') || 'general';
      const quizDir = path.join(process.cwd(), 'src', 'assets', 'quizzes', safeFolder);
      if (!fs.existsSync(quizDir)) {
        fs.mkdirSync(quizDir, { recursive: true });
      }
      const ext = isAudio ? audioExtensions[mimeBase] : imageExtensions[mimeBase];
      const prefix = isAudio ? 'voice' : 'img';
      const fileName = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${ext}`;
      const filePath = path.join(quizDir, fileName);
      fs.writeFileSync(filePath, buffer);

      return NextResponse.json({
        success: true,
        mediaType: isAudio ? 'audio' : 'image',
        url: `/assets/quizzes/${safeFolder}/${fileName}`,
      });
    } else if (type === 'article') {
      const safeFolder = targetId.replace(/[^a-zA-Z0-9_-]/g, '_') || `article_${Date.now()}`;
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
      // Event image upload
      const safeFolder = targetId.replace(/[^a-zA-Z0-9_-]/g, '_');
      const eventDir = path.join(process.cwd(), 'src', 'assets', safeFolder);
      if (!fs.existsSync(eventDir)) {
        fs.mkdirSync(eventDir, { recursive: true });
      }
      const ext = imageExtensions[mimeBase];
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
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}
