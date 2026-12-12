import fs from 'fs';
import path from 'path';

const ASSETS_ROOT = path.resolve(process.cwd(), 'src', 'assets');
const PUBLIC_MEMBERS_ROOT = path.resolve(process.cwd(), 'public', 'images', 'members');

function resolveInside(root: string, relativePath: string): string | null {
  const cleanRel = relativePath.replace(/^\/+/, '');
  if (!cleanRel) return null;
  const resolved = path.resolve(root, cleanRel);
  const rel = path.relative(root, resolved);
  if (!rel || rel.startsWith(`..${path.sep}`) || rel === '..' || path.isAbsolute(rel)) {
    return null;
  }
  return resolved;
}

/**
 * Strips query/hash from a URL so `/assets/foo/bar.png?t=123` resolves to `/assets/foo/bar.png`.
 */
export function stripUrlQuery(url?: string): string {
  return typeof url === 'string' ? url.split('?')[0].split('#')[0].trim() : '';
}

/**
 * Deletes a single local media file referenced by `/assets/...`, `/api/assets/...`,
 * or `/images/members/...`. External URLs and missing files are safely ignored.
 */
export function deleteLocalAssetUrl(url?: string): boolean {
  const clean = stripUrlQuery(url);
  if (!clean) return false;

  let targetPath: string | null = null;
  if (clean.startsWith('/assets/')) {
    targetPath = resolveInside(ASSETS_ROOT, clean.slice('/assets/'.length));
  } else if (clean.startsWith('/api/assets/')) {
    targetPath = resolveInside(ASSETS_ROOT, clean.slice('/api/assets/'.length));
  } else if (clean.startsWith('/images/members/')) {
    targetPath = resolveInside(PUBLIC_MEMBERS_ROOT, clean.slice('/images/members/'.length));
  }

  if (!targetPath) return false;

  try {
    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
      fs.unlinkSync(targetPath);
      return true;
    }
  } catch (err) {
    console.error('Failed to delete local asset:', targetPath, err);
  }
  return false;
}

/**
 * Recursively deletes a folder inside `src/assets/` (never `src/assets` itself).
 */
export function deleteAssetFolder(relativeFolder: string): boolean {
  const targetDir = resolveInside(ASSETS_ROOT, relativeFolder);
  if (!targetDir) return false;

  try {
    if (fs.existsSync(targetDir) && fs.statSync(targetDir).isDirectory()) {
      fs.rmSync(targetDir, { recursive: true, force: true });
      return true;
    }
  } catch (err) {
    console.error('Failed to delete asset folder:', targetDir, err);
  }
  return false;
}

/**
 * Deletes a folder inside `src/assets/` only if it exists and is empty.
 */
export function removeAssetFolderIfEmpty(relativeFolder: string): void {
  const targetDir = resolveInside(ASSETS_ROOT, relativeFolder);
  if (!targetDir) return;
  try {
    if (fs.existsSync(targetDir) && fs.statSync(targetDir).isDirectory()) {
      const entries = fs.readdirSync(targetDir);
      if (entries.length === 0) {
        fs.rmdirSync(targetDir);
      }
    }
  } catch {
    // Ignore cleanup errors
  }
}
