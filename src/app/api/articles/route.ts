import { NextResponse } from 'next/server';
import {
  getArticles,
  saveArticles,
  ensureArticleFolder,
  sanitizeArticleFolder,
  listArticleImages,
  listArticleMedia,
  ArticleItem,
} from '@/utils/articleStorage';
import { isAdminRequest } from '@/utils/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get('public') === '1') {
    const visible = getArticles()
      .filter((a) => a.is_visible !== false)
      .map(({ html_content: _h, css_content: _c, ...meta }) => meta);
    return NextResponse.json(visible, {
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
    });
  }
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json(getArticles());
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const { id: requestedId, title, description, date, cover_image, html_content, css_content, folder, is_visible } = body;

    if (!title || !String(title).trim()) {
      return NextResponse.json({ error: 'Article title is required' }, { status: 400 });
    }

    const articles = getArticles();
    const customSlug = typeof requestedId === 'string' && requestedId.trim()
      ? sanitizeArticleFolder(requestedId, '')
      : '';
    if (typeof requestedId === 'string' && requestedId.trim() && !customSlug) {
      return NextResponse.json({ error: 'Invalid article URL name' }, { status: 400 });
    }
    const id = customSlug || `art-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    if (articles.some((a) => a.id === id)) {
      return NextResponse.json({ error: 'An article with this URL name already exists' }, { status: 409 });
    }
    const safeFolder = ensureArticleFolder(folder || id);
    const now = new Date().toISOString();
    const todayDate = now.split('T')[0];

    const newArticle: ArticleItem = {
      id,
      title: String(title).trim(),
      description: String(description || '').trim(),
      date: typeof date === 'string' && date.trim() ? date.trim() : todayDate,
      cover_image: typeof cover_image === 'string' && cover_image.trim() ? cover_image.trim() : undefined,
      html_content: String(html_content || ''),
      css_content: typeof css_content === 'string' && css_content.trim() ? css_content : undefined,
      folder: safeFolder,
      is_visible: is_visible !== false,
      created_at: now,
      updated_at: now,
    };

    articles.unshift(newArticle);
    saveArticles(articles);

    return NextResponse.json({
      ...newArticle,
      images: listArticleImages(safeFolder),
      media: listArticleMedia(safeFolder),
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to create article' },
      { status: 500 }
    );
  }
}
