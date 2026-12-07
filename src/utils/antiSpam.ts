import fs from 'fs';
import path from 'path';

export type AntiSpamMode = 'cookie_ip' | 'university_email_otp';

export interface AntiSpamSettings {
  enabled: boolean;
  turnstile_enabled: boolean;
  mode: AntiSpamMode;
  otp_domains: string[]; // Allowed e-mail service suffixes for OTP verification
  otp_ip_hourly_limit: number;
  per_event: {
    cookie_max: number;
    cookie_duration: string; // e.g. "5d", "12h"
    ip_max: number;
    ip_duration: string; // e.g. "1d", "24h"
  };
  all_events: {
    cookie_enabled: boolean;
    cookie_max: number;
    cookie_duration: string;
    ip_enabled: boolean;
    ip_max: number;
    ip_duration: string;
  };
}

export interface CookieRegRecord {
  token: string;
  event_id: string;
  participant_id: string;
  created_at: number;
}

export interface IpRegRecord {
  ip: string;
  event_id: string;
  created_at: number;
}

export interface OtpRecord {
  email: string;
  event_id: string;
  code_hash: string;
  salt: string;
  created_at: number;
  expires_at: number;
  attempts: number;
  verified_at?: number;
  verification_token_hash?: string;
}

export interface OtpRateRecord {
  ip: string;
  created_at: number;
}

export interface OtpResendRecord {
  key: string;
  resend_count: number;
  resend_available_at: number;
  updated_at: number;
}

interface AntiSpamStore {
  cookie_records: CookieRegRecord[];
  ip_records: IpRegRecord[];
  otp_records: OtpRecord[];
  otp_rate_records: OtpRateRecord[];
  otp_resend_records: OtpResendRecord[];
}

export const DEFAULT_ANTI_SPAM_SETTINGS: AntiSpamSettings = {
  enabled: true,
  turnstile_enabled: true,
  mode: 'cookie_ip',
  otp_domains: ['@stu.univ-saida.dz', '@gmail.com'],
  otp_ip_hourly_limit: 30,
  per_event: {
    cookie_max: 1,
    cookie_duration: '5d',
    ip_max: 10,
    ip_duration: '1d',
  },
  all_events: {
    cookie_enabled: true,
    cookie_max: 5,
    cookie_duration: '7d',
    ip_enabled: true,
    ip_max: 25,
    ip_duration: '1d',
  },
};

const SETTINGS_FILE = path.join(process.cwd(), 'src', 'anti-spam-settings.json');
const RECORDS_FILE = path.join(process.cwd(), 'src', 'anti-spam-records.json');

export function parseDurationToMs(input: unknown, fallbackMs: number): number {
  if (typeof input === 'number' && Number.isFinite(input) && input > 0) {
    return Math.round(input * 3600 * 1000);
  }
  if (typeof input !== 'string') return fallbackMs;
  const trimmed = input.trim().toLowerCase();
  const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*([dh])?$/);
  if (!match) return fallbackMs;
  const amount = parseFloat(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return fallbackMs;
  const unit = match[2] || 'h';
  const multiplier = unit === 'd' ? 24 * 3600 * 1000 : 3600 * 1000;
  return Math.max(60 * 1000, Math.round(amount * multiplier));
}

export function normalizeDurationString(input: unknown, fallback: string): string {
  if (typeof input !== 'string') return fallback;
  const trimmed = input.trim().toLowerCase();
  const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*([dh])$/);
  if (!match) return fallback;
  const amount = parseFloat(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return fallback;
  return `${amount}${match[2]}`;
}

export function normalizeOtpDomain(input: unknown): string {
  if (typeof input !== 'string') return '';
  const trimmed = input.trim().toLowerCase().replace(/^@+/, '');
  const normalized = `@${trimmed}`;
  return /^@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(normalized)
    ? normalized
    : '';
}

export function normalizeOtpDomains(
  input: unknown,
  fallback: string[] = DEFAULT_ANTI_SPAM_SETTINGS.otp_domains,
  legacyInput?: unknown
): string[] {
  const source = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? [input]
      : typeof legacyInput === 'string'
        ? [legacyInput, ...fallback]
        : [];
  const domains = Array.from(new Set(source.map(normalizeOtpDomain).filter(Boolean)));
  return domains.length > 0 ? domains : [...fallback];
}

export function isAllowedOtpEmail(email: string, domains: string[]): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  return domains.some((domain) => normalizedEmail.endsWith(domain.toLowerCase()));
}

export function formatAllowedOtpDomains(domains: string[]): string {
  return domains.join(', ');
}

export function getAntiSpamSettings(): AntiSpamSettings {
  try {
    if (!fs.existsSync(SETTINGS_FILE)) {
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_ANTI_SPAM_SETTINGS, null, 2), 'utf8');
      return { ...DEFAULT_ANTI_SPAM_SETTINGS };
    }
    const raw = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8') || '{}');
    const mode: AntiSpamMode =
      raw.mode === 'university_email_otp' ? 'university_email_otp' : 'cookie_ip';
    return {
      enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : true,
      turnstile_enabled: raw.turnstile_enabled !== undefined
        ? Boolean(raw.turnstile_enabled)
        : DEFAULT_ANTI_SPAM_SETTINGS.turnstile_enabled,
      mode,
      otp_domains: normalizeOtpDomains(raw.otp_domains, DEFAULT_ANTI_SPAM_SETTINGS.otp_domains, raw.otp_domain),
      otp_ip_hourly_limit: Math.max(1, Math.min(500, Math.floor(Number(raw.otp_ip_hourly_limit) || DEFAULT_ANTI_SPAM_SETTINGS.otp_ip_hourly_limit))),
      per_event: {
        cookie_max: Math.max(1, Math.floor(Number(raw.per_event?.cookie_max) || DEFAULT_ANTI_SPAM_SETTINGS.per_event.cookie_max)),
        cookie_duration: normalizeDurationString(raw.per_event?.cookie_duration, DEFAULT_ANTI_SPAM_SETTINGS.per_event.cookie_duration),
        ip_max: Math.max(1, Math.floor(Number(raw.per_event?.ip_max) || DEFAULT_ANTI_SPAM_SETTINGS.per_event.ip_max)),
        ip_duration: normalizeDurationString(raw.per_event?.ip_duration, DEFAULT_ANTI_SPAM_SETTINGS.per_event.ip_duration),
      },
      all_events: {
        cookie_enabled: raw.all_events?.cookie_enabled !== undefined ? Boolean(raw.all_events.cookie_enabled) : true,
        cookie_max: Math.max(1, Math.floor(Number(raw.all_events?.cookie_max) || DEFAULT_ANTI_SPAM_SETTINGS.all_events.cookie_max)),
        cookie_duration: normalizeDurationString(raw.all_events?.cookie_duration, DEFAULT_ANTI_SPAM_SETTINGS.all_events.cookie_duration),
        ip_enabled: raw.all_events?.ip_enabled !== undefined ? Boolean(raw.all_events.ip_enabled) : true,
        ip_max: Math.max(1, Math.floor(Number(raw.all_events?.ip_max) || DEFAULT_ANTI_SPAM_SETTINGS.all_events.ip_max)),
        ip_duration: normalizeDurationString(raw.all_events?.ip_duration, DEFAULT_ANTI_SPAM_SETTINGS.all_events.ip_duration),
      },
    };
  } catch (err) {
    console.error('Error reading anti-spam settings:', err);
    return { ...DEFAULT_ANTI_SPAM_SETTINGS };
  }
}

export function saveAntiSpamSettings(input: Partial<AntiSpamSettings>): AntiSpamSettings {
  const current = getAntiSpamSettings();
  const mode: AntiSpamMode =
    input.mode === 'university_email_otp' || input.mode === 'cookie_ip'
      ? input.mode
      : current.mode;

  const next: AntiSpamSettings = {
    enabled: input.enabled !== undefined ? Boolean(input.enabled) : current.enabled,
    turnstile_enabled: input.turnstile_enabled !== undefined
      ? Boolean(input.turnstile_enabled)
      : current.turnstile_enabled,
    mode,
    otp_domains: normalizeOtpDomains(input.otp_domains, current.otp_domains, (input as Partial<AntiSpamSettings> & { otp_domain?: unknown }).otp_domain),
    otp_ip_hourly_limit: Math.max(1, Math.min(500, Math.floor(Number(input.otp_ip_hourly_limit) || current.otp_ip_hourly_limit))),
    per_event: {
      cookie_max: Math.max(1, Math.floor(Number(input.per_event?.cookie_max) || current.per_event.cookie_max)),
      cookie_duration: normalizeDurationString(input.per_event?.cookie_duration, current.per_event.cookie_duration),
      ip_max: Math.max(1, Math.floor(Number(input.per_event?.ip_max) || current.per_event.ip_max)),
      ip_duration: normalizeDurationString(input.per_event?.ip_duration, current.per_event.ip_duration),
    },
    all_events: {
      cookie_enabled: input.all_events?.cookie_enabled !== undefined ? Boolean(input.all_events.cookie_enabled) : current.all_events.cookie_enabled,
      cookie_max: Math.max(1, Math.floor(Number(input.all_events?.cookie_max) || current.all_events.cookie_max)),
      cookie_duration: normalizeDurationString(input.all_events?.cookie_duration, current.all_events.cookie_duration),
      ip_enabled: input.all_events?.ip_enabled !== undefined ? Boolean(input.all_events.ip_enabled) : current.all_events.ip_enabled,
      ip_max: Math.max(1, Math.floor(Number(input.all_events?.ip_max) || current.all_events.ip_max)),
      ip_duration: normalizeDurationString(input.all_events?.ip_duration, current.all_events.ip_duration),
    },
  };
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

export function readAndPruneAntiSpamRecords(settings?: AntiSpamSettings): AntiSpamStore {
  const cfg = settings || getAntiSpamSettings();
  const now = Date.now();
  const maxCookieRetentionMs = Math.max(
    parseDurationToMs(cfg.per_event.cookie_duration, 5 * 24 * 3600 * 1000),
    parseDurationToMs(cfg.all_events.cookie_duration, 7 * 24 * 3600 * 1000)
  );
  const maxIpRetentionMs = Math.max(
    parseDurationToMs(cfg.per_event.ip_duration, 24 * 3600 * 1000),
    parseDurationToMs(cfg.all_events.ip_duration, 24 * 3600 * 1000)
  );

  try {
    if (!fs.existsSync(RECORDS_FILE)) {
      const empty: AntiSpamStore = { cookie_records: [], ip_records: [], otp_records: [], otp_rate_records: [], otp_resend_records: [] };
      fs.writeFileSync(RECORDS_FILE, JSON.stringify(empty, null, 2), 'utf8');
      return empty;
    }
    const raw = JSON.parse(fs.readFileSync(RECORDS_FILE, 'utf8') || '{}');
    const cookiesRaw: CookieRegRecord[] = Array.isArray(raw.cookie_records) ? raw.cookie_records : [];
    const ipsRaw: IpRegRecord[] = Array.isArray(raw.ip_records) ? raw.ip_records : [];
    const otpsRaw: OtpRecord[] = Array.isArray(raw.otp_records) ? raw.otp_records : [];
    const otpRatesRaw: OtpRateRecord[] = Array.isArray(raw.otp_rate_records) ? raw.otp_rate_records : [];
    const otpResendsRaw: OtpResendRecord[] = Array.isArray(raw.otp_resend_records) ? raw.otp_resend_records : [];

    const prunedCookies = cookiesRaw.filter((r) => r && now - r.created_at < maxCookieRetentionMs);
    const prunedIps = ipsRaw.filter((r) => r && now - r.created_at < maxIpRetentionMs);
    const prunedOtps = otpsRaw.filter((r) =>
      r && (now < r.expires_at || (r.verified_at !== undefined && now - r.verified_at < 30 * 60 * 1000))
    );
    const prunedOtpRates = otpRatesRaw.filter((r) => r && now - r.created_at < 60 * 60 * 1000);
    const prunedOtpResends = otpResendsRaw.filter((r) => r && typeof r.key === 'string' && now - r.updated_at < 30 * 24 * 60 * 60 * 1000);

    if (
      prunedCookies.length !== cookiesRaw.length ||
      prunedIps.length !== ipsRaw.length ||
      prunedOtps.length !== otpsRaw.length ||
      prunedOtpRates.length !== otpRatesRaw.length ||
      prunedOtpResends.length !== otpResendsRaw.length
    ) {
      fs.writeFileSync(
        RECORDS_FILE,
        JSON.stringify(
          { cookie_records: prunedCookies, ip_records: prunedIps, otp_records: prunedOtps, otp_rate_records: prunedOtpRates, otp_resend_records: prunedOtpResends },
          null,
          2
        ),
        'utf8'
      );
    }

    return { cookie_records: prunedCookies, ip_records: prunedIps, otp_records: prunedOtps, otp_rate_records: prunedOtpRates, otp_resend_records: prunedOtpResends };
  } catch (err) {
    console.error('Error reading anti-spam records:', err);
    return { cookie_records: [], ip_records: [], otp_records: [], otp_rate_records: [], otp_resend_records: [] };
  }
}

export function saveAntiSpamRecords(store: AntiSpamStore): boolean {
  try {
    fs.writeFileSync(RECORDS_FILE, JSON.stringify(store, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error saving anti-spam records:', err);
    return false;
  }
}

export function clearAntiSpamRecords() {
  saveAntiSpamRecords({ cookie_records: [], ip_records: [], otp_records: [], otp_rate_records: [], otp_resend_records: [] });
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return '127.0.0.1';
}
