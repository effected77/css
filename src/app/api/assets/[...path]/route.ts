import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'path';
import { Readable } from 'node:stream';

const CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.jfif': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.bmp': 'image/bmp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.ogv': 'video/ogg',
};

export const runtime = 'nodejs';

async function serveAsset(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
  headOnly = false
) {
  try {
    const { path: assetSegments } = await context.params;
    const assetsRoot = path.resolve(process.cwd(), 'src', 'assets');
    const filePath = path.resolve(assetsRoot, ...assetSegments);
    const relativePath = path.relative(assetsRoot, filePath);
    if (!relativePath || relativePath.startsWith(`..${path.sep}`) || relativePath === '..' || path.isAbsolute(relativePath)) {
      return new NextResponse('Invalid asset path', { status: 403 });
    }

    if (!fs.existsSync(filePath)) return new NextResponse('File not found', { status: 404 });

    const fileInfo = fs.statSync(filePath);
    if (!fileInfo.isFile()) return new NextResponse('File not found', { status: 404 });

    const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()];
    if (!contentType) return new NextResponse('Unsupported asset type', { status: 415 });

    const headers = new Headers({
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
      'Accept-Ranges': 'bytes',
      'X-Content-Type-Options': 'nosniff',
    });

    if (headOnly || fileInfo.size === 0) {
      headers.set('Content-Length', String(fileInfo.size));
      return new NextResponse(null, { headers });
    }

    let start = 0;
    let end = fileInfo.size - 1;
    let status = 200;
    const range = request.headers.get('range');

    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (!match || (!match[1] && !match[2])) {
        return new NextResponse(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${fileInfo.size}`, 'Accept-Ranges': 'bytes' },
        });
      }

      if (match[1]) {
        start = Number(match[1]);
        if (match[2]) end = Math.min(Number(match[2]), fileInfo.size - 1);
      } else {
        const suffixLength = Number(match[2]);
        start = Math.max(fileInfo.size - suffixLength, 0);
      }

      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= fileInfo.size) {
        return new NextResponse(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${fileInfo.size}`, 'Accept-Ranges': 'bytes' },
        });
      }

      status = 206;
      headers.set('Content-Range', `bytes ${start}-${end}/${fileInfo.size}`);
    }

    headers.set('Content-Length', String(end - start + 1));
    const stream = fs.createReadStream(filePath, { start, end });
    const body = Readable.toWeb(stream) as ReadableStream<Uint8Array>;
    return new NextResponse(body, { status, headers });
  } catch (error) {
    console.error('Error serving asset:', error);
    return new NextResponse('Error serving file', { status: 500 });
  }
}

export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  return serveAsset(request, context);
}

export async function HEAD(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  return serveAsset(request, context, true);
}
