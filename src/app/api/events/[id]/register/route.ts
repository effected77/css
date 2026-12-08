import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { calculateEventStatus } from '@/utils/algiersTime';
import { getEventRegistrationFields, isEmailRegistrationField } from '@/utils/registrationForm';
import {
  getAntiSpamSettings,
  readAndPruneAntiSpamRecords,
  saveAntiSpamRecords,
  parseDurationToMs,
  getClientIp,
  isAllowedOtpEmail,
  formatAllowedOtpDomains,
} from '@/utils/antiSpam';
import { verifyTurnstileToken } from '@/utils/turnstile';

export const dynamic = 'force-dynamic';

const COOKIE_NAME = 'cssc_reg_token';
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 1 year persistent cookie
const otpVerificationCookieName = (eventId: string) => `cssc_email_otp_${eventId}`;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    if (!fs.existsSync(eventsFilePath)) {
      return NextResponse.json({ error: 'Events file not found' }, { status: 404 });
    }

    const content = fs.readFileSync(eventsFilePath, 'utf8');
    const eventsData = JSON.parse(content);
    const eventIndex = parseInt(id);

    if (isNaN(eventIndex) || eventIndex < 0 || eventIndex >= eventsData.events.length) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const event = eventsData.events[eventIndex];
    const status = calculateEventStatus(
      event.date,
      event.start_time,
      event.duration_days || 1,
      event.status
    );

    const participants = Array.isArray(event.registered_participants) ? event.registered_participants : [];
    const maxSeats = event.max_seats !== undefined ? Math.max(1, Number(event.max_seats) || 60) : 60;
    const registeredCount = participants.length;
    const isFull = registeredCount >= maxSeats;

    // Check if returning browser cookie already registered for this event
    let existingRegistration: any = null;
    const settings = getAntiSpamSettings();
    const token = request.cookies.get(COOKIE_NAME)?.value;

    if (settings.enabled && settings.mode === 'cookie_ip' && token && settings.per_event.cookie_max === 1) {
      const records = readAndPruneAntiSpamRecords(settings);
      const now = Date.now();
      const perEventCookieMs = parseDurationToMs(settings.per_event.cookie_duration, 5 * 24 * 3600 * 1000);
      const matchingRecord = records.cookie_records.find(
        (r) =>
          r.token === token &&
          r.event_id === id &&
          now - r.created_at < perEventCookieMs
      );
      if (matchingRecord) {
        const foundParticipant = participants.find((p: any) => p.id === matchingRecord.participant_id);
        if (foundParticipant) {
          existingRegistration = foundParticipant;
        }
      }
    }

    return NextResponse.json({
      id,
      title: event.title,
      date: event.date,
      start_time: event.start_time || '',
      duration_days: event.duration_days || 1,
      location: event.location || 'Faculty of MIT Rooms',
      description: event.description || '',
      status,
      registration_enabled: Boolean(event.registration_enabled),
      max_seats: maxSeats,
      registered_count: registeredCount,
      is_full: isFull,
      registration_fields: getEventRegistrationFields(event),
      anti_spam_mode: settings.enabled ? settings.mode : 'none',
      otp_domains: settings.otp_domains,
      turnstile_enabled: settings.turnstile_enabled,
      existing_registration: existingRegistration,
    });
  } catch (error) {
    console.error('Error fetching event registration info:', error);
    return NextResponse.json({ error: 'Failed to load event' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    if (!fs.existsSync(eventsFilePath)) {
      return NextResponse.json({ error: 'Events file not found' }, { status: 404 });
    }

    const content = fs.readFileSync(eventsFilePath, 'utf8');
    const eventsData = JSON.parse(content);
    const eventIndex = parseInt(id);

    if (isNaN(eventIndex) || eventIndex < 0 || eventIndex >= eventsData.events.length) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const event = eventsData.events[eventIndex];

    // Check if registration is enabled for this event
    if (!event.registration_enabled) {
      return NextResponse.json(
        { error: 'Public registration is currently closed or not enabled for this event.' },
        { status: 403 }
      );
    }

    const participants = event.registered_participants || [];
    const maxSeats = event.max_seats !== undefined ? Math.max(1, Number(event.max_seats) || 60) : 60;

    // Apply exactly one anti-spam method: IP/cookie limits or e-mail OTP.
    const settings = getAntiSpamSettings();
    const emailOtpEnabled = settings.enabled && settings.mode === 'university_email_otp';
    const records = readAndPruneAntiSpamRecords(settings);
    const now = Date.now();
    const clientIp = getClientIp(request);
    let token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token) {
      token = crypto.randomUUID();
    }

    if (settings.enabled && !emailOtpEnabled) {
      const perEventCookieMs = parseDurationToMs(settings.per_event.cookie_duration, 5 * 24 * 3600 * 1000);
      const perEventIpMs = parseDurationToMs(settings.per_event.ip_duration, 24 * 3600 * 1000);

      // Only count cookie records whose participant still exists in the event (or all active for global)
      const activePerEventCookieRecs = records.cookie_records.filter(
        (r) =>
          r.token === token &&
          r.event_id === id &&
          now - r.created_at < perEventCookieMs &&
          participants.some((p: any) => p.id === r.participant_id)
      );

      if (activePerEventCookieRecs.length >= settings.per_event.cookie_max) {
        if (settings.per_event.cookie_max === 1) {
          const existingP = participants.find((p: any) => p.id === activePerEventCookieRecs[0].participant_id);
          if (existingP) {
            return NextResponse.json({
              success: true,
              already_registered: true,
              already_registered_cookie: true,
              participant: existingP,
            });
          }
        }
        return NextResponse.json(
          {
            error: 'You have reached the maximum number of registrations allowed from this browser for this event.',
            code: 'COOKIE_LIMIT',
          },
          { status: 429 }
        );
      }

      if (settings.all_events.cookie_enabled) {
        const allEventsCookieMs = parseDurationToMs(settings.all_events.cookie_duration, 7 * 24 * 3600 * 1000);
        const activeAllCookieCount = records.cookie_records.filter(
          (r) => r.token === token && now - r.created_at < allEventsCookieMs
        ).length;
        if (activeAllCookieCount >= settings.all_events.cookie_max) {
          return NextResponse.json(
            {
              error: 'You have reached the maximum number of registrations allowed from this browser across events.',
              code: 'GLOBAL_COOKIE_LIMIT',
            },
            { status: 429 }
          );
        }
      }

      const activePerEventIpCount = records.ip_records.filter(
        (r) => r.ip === clientIp && r.event_id === id && now - r.created_at < perEventIpMs
      ).length;

      if (activePerEventIpCount >= settings.per_event.ip_max) {
        return NextResponse.json(
          {
            error: 'Too many registration attempts from this network. Please try with another network.',
            code: 'IP_LIMIT',
          },
          { status: 429 }
        );
      }

      if (settings.all_events.ip_enabled) {
        const allEventsIpMs = parseDurationToMs(settings.all_events.ip_duration, 24 * 3600 * 1000);
        const activeAllIpCount = records.ip_records.filter(
          (r) => r.ip === clientIp && now - r.created_at < allEventsIpMs
        ).length;
        if (activeAllIpCount >= settings.all_events.ip_max) {
          return NextResponse.json(
            {
              error: 'Too many registration attempts from this network. Please try with another network.',
              code: 'GLOBAL_IP_LIMIT',
            },
            { status: 429 }
          );
        }
      }
    }

    const body = await request.json();
    if (settings.turnstile_enabled && !emailOtpEnabled) {
      const captcha = await verifyTurnstileToken(body.turnstileToken, 'event_register');
      if (!captcha.configured) {
        return NextResponse.json({ error: 'Bot protection is not configured on this server.' }, { status: 503 });
      }
      if (!captcha.valid) {
        return NextResponse.json({ error: 'Complete the security check and try again.' }, { status: 400 });
      }
    }
    const fields = getEventRegistrationFields(event);
    const rawValues: Record<string, unknown> =
      body && typeof body.values === 'object' && body.values !== null
        ? { ...body.values }
        : { ...body };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanedValues: Record<string, string> = {};
    const emailField = fields.find(isEmailRegistrationField);
    const rawEmail = emailOtpEnabled
      ? body.verified_email
      : emailField
        ? rawValues[emailField.id]
        : rawValues.email;
    let primaryEmail = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';

    if (primaryEmail && !emailRegex.test(primaryEmail)) {
      return NextResponse.json(
        { error: emailOtpEnabled ? `Use an e-mail address from one of the allowed services: ${formatAllowedOtpDomains(settings.otp_domains)}.` : 'Please enter a valid e-mail address.' },
        { status: 400 }
      );
    }

    if (emailOtpEnabled) {
      if (!isAllowedOtpEmail(primaryEmail, settings.otp_domains)) {
        return NextResponse.json(
          { error: `Use an e-mail address from one of the allowed services: ${formatAllowedOtpDomains(settings.otp_domains)}.`, code: 'INVALID_ALLOWED_EMAIL' },
          { status: 400 }
        );
      }

      const otp = records.otp_records.find((record) => record.email === primaryEmail && record.event_id === id);
      const verificationToken = request.cookies.get(otpVerificationCookieName(id))?.value || '';
      const verificationTokenHash = crypto.createHash('sha256').update(verificationToken).digest('hex');
      const storedTokenHash = Buffer.from(otp?.verification_token_hash || '', 'hex');
      const providedTokenHash = Buffer.from(verificationTokenHash, 'hex');
      const tokenMatches = storedTokenHash.length === providedTokenHash.length && storedTokenHash.length > 0 && crypto.timingSafeEqual(storedTokenHash, providedTokenHash);
      if (!otp || !otp.verified_at || Date.now() - otp.verified_at > 30 * 60 * 1000 || !tokenMatches) {
        return NextResponse.json({ error: 'Verify your e-mail before submitting the registration.', code: 'OTP_REQUIRED' }, { status: 400 });
      }

      const existingParticipant = participants.find((p: any) => (p.email || '').trim().toLowerCase() === primaryEmail);
      if (existingParticipant) {
        records.otp_records = records.otp_records.filter((record) => !(record.email === primaryEmail && record.event_id === id));
        saveAntiSpamRecords(records);
        const response = NextResponse.json({ success: true, already_registered: true, participant: existingParticipant });
        if (emailOtpEnabled) {
          response.cookies.set(otpVerificationCookieName(id), '', {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: `/api/events/${id}/register`,
            maxAge: 0,
          });
        }
        return response;
      }

    } else if (primaryEmail) {
      const existingParticipant = participants.find((p: any) => (p.email || '').trim().toLowerCase() === primaryEmail);
      if (existingParticipant) {
        return NextResponse.json({ success: true, already_registered: true, requires_existing_pass_verification: true });
      }
    }

    for (const field of fields) {
      const raw = rawValues[field.id];
      const val = typeof raw === 'string' ? raw.trim() : '';
      const emailLike = isEmailRegistrationField(field);

      if (field.required && val.length === 0) {
        return NextResponse.json(
          { error: `Please fill in "${field.label}".` },
          { status: 400 }
        );
      }

      if (emailLike && val.length > 0 && !emailRegex.test(val)) {
        return NextResponse.json(
          { error: `Please enter a valid email address for "${field.label}".` },
          { status: 400 }
        );
      }

      const normalized = emailLike ? val.toLowerCase() : val;
      cleanedValues[field.id] = normalized;
      if (emailLike && !primaryEmail && normalized) {
        primaryEmail = normalized;
      }
    }

    // Allow existing registrants to retrieve their pass even when all seats are filled.
    if (participants.length >= maxSeats) {
      return NextResponse.json(
        { error: 'Places are full for this event.', code: 'PLACES_FULL' },
        { status: 409 }
      );
    }

    const resolvedName =
      cleanedValues.name ||
      cleanedValues[fields.find((f) => f.type === 'text')?.id || ''] ||
      '';
    const resolvedDegree = cleanedValues.degree || '';

    const newParticipant = {
      id: `part_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: resolvedName,
      degree: resolvedDegree,
      email: primaryEmail,
      custom_fields: cleanedValues,
      registered_at: new Date().toISOString(),
    };

    if (!event.registered_participants) {
      event.registered_participants = [];
    }

    event.registered_participants.push(newParticipant);
    fs.writeFileSync(eventsFilePath, JSON.stringify(eventsData, null, 2), 'utf8');

    // Record cookie & IP entries for anti-spam tracking
    if (emailOtpEnabled) {
      records.otp_records = records.otp_records.filter((record) => !(record.email === primaryEmail && record.event_id === id));
      saveAntiSpamRecords(records);
    } else if (settings.enabled) {
      records.cookie_records.push({
        token,
        event_id: id,
        participant_id: newParticipant.id,
        created_at: now,
      });
      records.ip_records.push({
        ip: clientIp,
        event_id: id,
        created_at: now,
      });
      saveAntiSpamRecords(records);
    }

    const response = NextResponse.json({
      success: true,
      message: 'Registration confirmed successfully!',
      eventTitle: event.title,
      participant: newParticipant,
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: COOKIE_MAX_AGE_SECONDS,
    });
    if (emailOtpEnabled) {
      response.cookies.set(otpVerificationCookieName(id), '', {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: `/api/events/${id}/register`,
        maxAge: 0,
      });
    }

    return response;
  } catch (error) {
    console.error('Error registering for event:', error);
    return NextResponse.json({ error: 'Failed to process registration' }, { status: 500 });
  }
}
