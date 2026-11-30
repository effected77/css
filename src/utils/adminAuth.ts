import { createHmac, timingSafeEqual } from 'crypto';

const COOKIE_NAME = 'cssc_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8;

function signingSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || '';
}

function signature(payload: string, secret: string) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createAdminSession() {
  const secret = signingSecret();
  if (!secret || !process.env.ADMIN_PASSWORD) return null;
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_TTL_SECONDS * 1000 })).toString('base64url');
  return `${payload}.${signature(payload, secret)}`;
}

export function isAdminRequest(request: Request) {
  const secret = signingSecret();
  if (!secret || !process.env.ADMIN_PASSWORD) return false;
  const cookieHeader = request.headers.get('cookie') || '';
  const value = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1);
  if (!value) return false;

  const [payload, providedSignature] = value.split('.');
  if (!payload || !providedSignature) return false;

  const expected = Buffer.from(signature(payload, secret));
  const provided = Buffer.from(providedSignature);
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) return false;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number };
    return typeof session.exp === 'number' && session.exp > Date.now();
  } catch {
    return false;
  }
}

export const adminCookieName = COOKIE_NAME;
export const adminSessionMaxAge = SESSION_TTL_SECONDS;
