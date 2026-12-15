export interface MemberSocials {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  linkedin?: string;
}

export function normalizeSocialUrl(raw?: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function sanitizeMemberSocials(raw: unknown): MemberSocials | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const socials: MemberSocials = {};
  for (const key of ['facebook', 'instagram', 'twitter', 'linkedin'] as const) {
    const val = normalizeSocialUrl(obj[key]);
    if (val) socials[key] = val;
  }
  return Object.keys(socials).length > 0 ? socials : undefined;
}
