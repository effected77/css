import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';
import { sanitizeArticleFolder, listArticleImages } from '@/utils/articleStorage';

export async function DELETE(request: Request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { folder, filename } = await request.json();
    const safeFolder = sanitizeArticleFolder(folder);
    const safeFilename = path.basename(String(filename || ''));
    if (!safeFilename) {
      return NextResponse.json({ error: 'Filename is required' }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), 'src', 'assets', 'articles', safeFolder, safeFilename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return NextResponse.json({
      success: true,
      images: listArticleImages(safeFolder),
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to delete article image' },
      { status: 500 }
    );
  }
}
