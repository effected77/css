import fs from 'fs';
import path from 'path';

export const MEMBER_IMAGE_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.avif',
  '.bmp',
  '.svg',
  '.jfif',
] as const;

const MEMBER_IMAGE_EXT_SET = new Set<string>(MEMBER_IMAGE_EXTENSIONS);

function findMemberFileInDir(dir: string, idStr: string): string | null {
  if (!fs.existsSync(dir)) return null;

  for (const ext of MEMBER_IMAGE_EXTENSIONS) {
    const candidate = `${idStr}${ext}`;
    if (fs.existsSync(path.join(dir, candidate))) {
      return candidate;
    }
  }

  // Case-insensitive fallback (for uppercase extensions like .PNG / .JPG on Linux)
  try {
    const entries = fs.readdirSync(dir);
    const prefix = `${idStr}.`.toLowerCase();
    for (const entry of entries) {
      const lower = entry.toLowerCase();
      if (lower.startsWith(prefix)) {
        const ext = path.extname(lower);
        if (MEMBER_IMAGE_EXT_SET.has(ext)) {
          return entry;
        }
      }
    }
  } catch {
    // Ignore directory read errors
  }

  return null;
}

function localMemberFileExists(imageUrl: string): boolean {
  const cleanUrl = imageUrl.split('?')[0].split('#')[0];

  if (cleanUrl.startsWith('/assets/members/')) {
    const rel = cleanUrl.slice('/assets/members/'.length);
    if (!rel || rel.includes('..')) return false;
    return fs.existsSync(path.join(process.cwd(), 'src', 'assets', 'members', rel));
  }

  if (cleanUrl.startsWith('/images/members/')) {
    const rel = cleanUrl.slice('/images/members/'.length);
    if (!rel || rel.includes('..')) return false;
    return fs.existsSync(path.join(process.cwd(), 'public', 'images', 'members', rel));
  }

  return true;
}

/**
 * Resolves a member's image URL, preferring an existing configured file and
 * otherwise scanning src/assets/members and public/images/members for any
 * supported image extension matching the member ID.
 */
export function resolveMemberImageUrl(id: number | string, configuredImage?: string): string {
  if (typeof configuredImage === 'string') {
    const trimmed = configuredImage.trim();
    if (trimmed === '') {
      return '';
    }
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
      return trimmed;
    }
    if (localMemberFileExists(trimmed)) {
      return trimmed;
    }
  }

  const idStr = String(id);
  const assetsDir = path.join(process.cwd(), 'src', 'assets', 'members');
  const assetMatch = findMemberFileInDir(assetsDir, idStr);
  if (assetMatch) {
    return `/assets/members/${assetMatch}`;
  }

  const publicDir = path.join(process.cwd(), 'public', 'images', 'members');
  const publicMatch = findMemberFileInDir(publicDir, idStr);
  if (publicMatch) {
    return `/images/members/${publicMatch}`;
  }

  return (typeof configuredImage === 'string' ? configuredImage.trim() : '') || `/images/members/${idStr}.jpg`;
}

/**
 * Removes any existing member photo files for a given ID before saving a new one,
 * preventing stale files with a different extension from shadowing the new upload.
 */
export function removeExistingMemberImages(idStr: string): void {
  const dirs = [
    path.join(process.cwd(), 'src', 'assets', 'members'),
    path.join(process.cwd(), 'public', 'images', 'members'),
  ];
  const prefix = `${idStr}.`.toLowerCase();

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    try {
      for (const entry of fs.readdirSync(dir)) {
        const lower = entry.toLowerCase();
        if (lower.startsWith(prefix) && MEMBER_IMAGE_EXT_SET.has(path.extname(lower))) {
          fs.unlinkSync(path.join(dir, entry));
        }
      }
    } catch {
      // Ignore cleanup errors
    }
  }
}
