import fs from 'fs';
import path from 'path';

export interface ArticleItem {
  id: string;
  title: string;
  description?: string;
  date?: string;
  cover_image?: string;
  html_content: string;
  css_content?: string;
  folder: string;
  images?: string[];
  media?: string[];
  is_visible?: boolean;
  created_at: string;
  updated_at: string;
}

const ARTICLES_FILE = path.join(process.cwd(), 'src', 'articles.json');
const ARTICLES_ASSETS_DIR = path.join(process.cwd(), 'src', 'assets', 'articles');

export function sanitizeArticleFolder(raw: string, fallback = 'article'): string {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || fallback;
}

export function listArticleImages(folder: string): string[] {
  const safeFolder = sanitizeArticleFolder(folder);
  const dir = path.join(ARTICLES_ASSETS_DIR, safeFolder);
  try {
    if (!fs.existsSync(dir)) return [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && /\.(png|jpe?g|webp|gif|svg)$/i.test(e.name))
      .map((e) => `/assets/articles/${safeFolder}/${e.name}`);
  } catch {
    return [];
  }
}

export function listArticleMedia(folder: string): string[] {
  const safeFolder = sanitizeArticleFolder(folder);
  const dir = path.join(ARTICLES_ASSETS_DIR, safeFolder);
  try {
    if (!fs.existsSync(dir)) return [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    return entries
      .filter((e) =>
        e.isFile() && /\.(png|jpe?g|webp|gif|svg|mp4|webm|mov|ogv|mp3|wav|ogg|m4a)$/i.test(e.name)
      )
      .map((e) => `/assets/articles/${safeFolder}/${e.name}`);
  } catch {
    return [];
  }
}

export function ensureArticleFolder(folder: string): string {
  const safeFolder = sanitizeArticleFolder(folder);
  const dir = path.join(ARTICLES_ASSETS_DIR, safeFolder);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return safeFolder;
}

export function getArticles(): ArticleItem[] {
  try {
    if (!fs.existsSync(ARTICLES_FILE)) return [];
    const raw = fs.readFileSync(ARTICLES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item: ArticleItem) => ({
      ...item,
      date: item.date || (item.created_at ? item.created_at.split('T')[0] : new Date().toISOString().split('T')[0]),
      cover_image: item.cover_image || undefined,
      is_visible: item.is_visible !== false,
      folder: sanitizeArticleFolder(item.folder || item.id),
      images: listArticleImages(item.folder || item.id),
      media: listArticleMedia(item.folder || item.id),
    }));
  } catch {
    return [];
  }
}

export function saveArticles(articles: ArticleItem[]): void {
  const dir = path.dirname(ARTICLES_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const toSave = articles.map(({ images: _images, media: _media, ...rest }) => rest);
  fs.writeFileSync(ARTICLES_FILE, JSON.stringify(toSave, null, 2), 'utf-8');
}

export function getArticleById(id: string): ArticleItem | null {
  const articles = getArticles();
  return articles.find((a) => a.id === id) || null;
}
