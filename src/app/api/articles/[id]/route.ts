import { NextResponse } from 'next/server';
import {
  getArticles,
  saveArticles,
  getArticleById,
  ensureArticleFolder,
  sanitizeArticleFolder,
  listArticleImages,
  listArticleMedia,
} from '@/utils/articleStorage';
import { isAdminRequest } from '@/utils/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const article = getArticleById(id);
  if (!article) {
    return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  }
  if (article.is_visible === false) {
    return NextResponse.json(
      { error: 'This article is currently not available', unavailable: true },
      { status: 403 }
    );
  }
  return NextResponse.json(article, {
    headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const articles = getArticles();
    const index = articles.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    const current = articles[index];
    let nextId = current.id;
    if (body.id !== undefined && String(body.id).trim() !== current.id) {
      const sanitizedId = sanitizeArticleFolder(String(body.id), '');
      if (!sanitizedId) {
        return NextResponse.json({ error: 'Article URL name cannot be empty or invalid' }, { status: 400 });
      }
      if (articles.some((a, i) => i !== index && a.id === sanitizedId)) {
        return NextResponse.json({ error: 'An article with this URL name already exists' }, { status: 409 });
      }
      nextId = sanitizedId;
    }

    const safeFolder = body.folder !== undefined ? ensureArticleFolder(body.folder || current.folder) : current.folder;

    const updated = {
      ...current,
      id: nextId,
      title: body.title !== undefined ? String(body.title).trim() : current.title,
      description: body.description !== undefined ? String(body.description).trim() : current.description,
      date:
        body.date !== undefined
          ? (typeof body.date === 'string' && body.date.trim() ? body.date.trim() : current.date)
          : current.date,
      cover_image:
        body.cover_image !== undefined
          ? (typeof body.cover_image === 'string' && body.cover_image.trim() ? body.cover_image.trim() : undefined)
          : current.cover_image,
      html_content: body.html_content !== undefined ? String(body.html_content) : current.html_content,
      css_content:
        body.css_content !== undefined
          ? (typeof body.css_content === 'string' && body.css_content.trim() ? body.css_content : undefined)
          : current.css_content,
      is_visible: body.is_visible !== undefined ? Boolean(body.is_visible) : current.is_visible !== false,
      folder: safeFolder,
      updated_at: new Date().toISOString(),
    };

    articles[index] = updated;
    saveArticles(articles);

    return NextResponse.json({
      ...updated,
      images: listArticleImages(safeFolder),
      media: listArticleMedia(safeFolder),
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to update article' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const articles = getArticles();
  const filtered = articles.filter((a) => a.id !== id);
  if (filtered.length === articles.length) {
    return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  }
  saveArticles(filtered);
  return NextResponse.json({ success: true });
}
