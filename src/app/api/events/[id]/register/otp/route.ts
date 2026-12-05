import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  getAntiSpamSettings,
  readAndPruneAntiSpamRecords,
  saveAntiSpamRecords,
  getClientIp,
  isAllowedOtpEmail,
  formatAllowedOtpDomains,
} from '@/utils/antiSpam';

export const dynamic = 'force-dynamic';

const verificationCookieName = (eventId: string) => `cssc_email_otp_${eventId}`;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char] || char);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const settings = getAntiSpamSettings();
    if (!settings.enabled || settings.mode !== 'university_email_otp') {
      return NextResponse.json(
        { error: 'E-mail OTP verification is not currently active.' },
        { status: 400 }
      );
    }

    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    if (!fs.existsSync(eventsFilePath)) {
      return NextResponse.json({ error: 'Events file not found' }, { status: 404 });
    }

    const eventsData = JSON.parse(fs.readFileSync(eventsFilePath, 'utf8'));
    const eventIndex = parseInt(id);
    if (isNaN(eventIndex) || eventIndex < 0 || eventIndex >= eventsData.events.length) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const event = eventsData.events[eventIndex];
    if (!event.registration_enabled) {
      return NextResponse.json(
        { error: 'Public registration is currently closed for this event.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!rawEmail || !emailRegex.test(rawEmail) || !isAllowedOtpEmail(rawEmail, settings.otp_domains)) {
      return NextResponse.json(
        {
          error: `Please enter an address from one of the allowed e-mail services: ${formatAllowedOtpDomains(settings.otp_domains)}.`,
          code: 'INVALID_ALLOWED_EMAIL',
        },
        { status: 400 }
      );
    }

    const records = readAndPruneAntiSpamRecords(settings);
    const now = Date.now();
    const clientIp = getClientIp(request);
    const resendKey = crypto.createHash('sha256').update(`${id}:${rawEmail}`).digest('hex');
    const resendRecord = records.otp_resend_records.find((record) => record.key === resendKey);
    const existingOtp = records.otp_records.find((record) => record.email === rawEmail && record.event_id === id);
    const verificationToken = request.cookies.get(verificationCookieName(id))?.value || '';
    const verificationTokenHash = verificationToken
      ? crypto.createHash('sha256').update(verificationToken).digest('hex')
      : '';

    if (body.action === 'verify') {
      const submittedCode = typeof body.code === 'string' ? body.code.trim() : '';
      if (!existingOtp || !existingOtp.code_hash || !existingOtp.salt || now >= existingOtp.expires_at) {
        return NextResponse.json({ error: 'Request a new e-mail verification code before continuing.', code: 'OTP_REQUIRED' }, { status: 400 });
      }
      if (existingOtp.attempts >= 5) {
        records.otp_records = records.otp_records.filter((record) => record !== existingOtp);
        saveAntiSpamRecords(records);
        return NextResponse.json({ error: 'Too many incorrect codes. Request a new verification code.', code: 'OTP_ATTEMPTS_EXCEEDED' }, { status: 429 });
      }

      existingOtp.attempts += 1;
      const submittedHash = crypto.createHash('sha256').update(`${existingOtp.salt}:${submittedCode}`).digest();
      const storedHash = Buffer.from(existingOtp.code_hash, 'hex');
      const codeMatches = /^\d{6}$/.test(submittedCode) && storedHash.length === submittedHash.length && crypto.timingSafeEqual(storedHash, submittedHash);
      if (!codeMatches) {
        saveAntiSpamRecords(records);
        return NextResponse.json({ error: 'That verification code is incorrect. Check your e-mail and try again.', code: 'OTP_INVALID' }, { status: 400 });
      }

      const eventParticipants = Array.isArray(event.registered_participants) ? event.registered_participants : [];
      const existingParticipant = eventParticipants.find((participant: any) => (participant.email || '').trim().toLowerCase() === rawEmail);
      if (existingParticipant) {
        records.otp_records = records.otp_records.filter((record) => !(record.email === rawEmail && record.event_id === id));
        saveAntiSpamRecords(records);
        return NextResponse.json({ success: true, already_registered: true, participant: existingParticipant });
      }

      existingOtp.verified_at = now;
      const verificationToken = crypto.randomBytes(32).toString('hex');
      existingOtp.verification_token_hash = crypto.createHash('sha256').update(verificationToken).digest('hex');
      if (!saveAntiSpamRecords(records)) {
        return NextResponse.json({ error: 'Could not verify this e-mail right now. Please try again.' }, { status: 500 });
      }
      const response = NextResponse.json({ success: true, verified: true });
      response.cookies.set(verificationCookieName(id), verificationToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: `/api/events/${id}/register`,
        maxAge: 30 * 60,
      });
      return response;
    }

    if (body.action === 'cooldown_status') {
      const retryAfterSeconds = resendRecord
        ? Math.max(0, Math.ceil((resendRecord.resend_available_at - now) / 1000))
        : 0;
      return NextResponse.json({
        success: true,
        code_sent: Boolean(existingOtp && now < existingOtp.expires_at),
        verified: Boolean(
          existingOtp?.verified_at &&
          now - existingOtp.verified_at < 30 * 60 * 1000 &&
          verificationTokenHash &&
          existingOtp.verification_token_hash === verificationTokenHash
        ),
        retry_after_seconds: retryAfterSeconds,
      });
    }

    if (resendRecord && now < resendRecord.resend_available_at) {
      const retryAfterSeconds = Math.ceil((resendRecord.resend_available_at - now) / 1000);
      return NextResponse.json(
        { error: `Please wait ${retryAfterSeconds}s before requesting another verification code.`, code: 'OTP_RESEND_COOLDOWN', retry_after_seconds: retryAfterSeconds },
        { status: 429 }
      );
    }

    const recentIpRequests = records.otp_rate_records.filter(
      (record) => record.ip === clientIp && now - record.created_at < 60 * 60 * 1000
    );
    if (recentIpRequests.length >= settings.otp_ip_hourly_limit) {
      return NextResponse.json(
        { error: `Too many verification requests from this network. The limit is ${settings.otp_ip_hourly_limit} per hour. Please try again later.`, code: 'OTP_NETWORK_LIMIT' },
        { status: 429 }
      );
    }

    const brevoApiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    if (!brevoApiKey || !senderEmail) {
      return NextResponse.json(
        { error: 'Brevo email is not configured. Set BREVO_API_KEY and BREVO_SENDER_EMAIL on the server.' },
        { status: 500 }
      );
    }

    const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    const salt = crypto.randomBytes(16).toString('hex');
    const codeHash = crypto.createHash('sha256').update(`${salt}:${code}`).digest('hex');
    const senderName = process.env.BREVO_SENDER_NAME || 'CSSC Club';
    const safeEventTitle = escapeHtml(String(event.title || 'event'));

    const sendRes = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': brevoApiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: rawEmail }],
        subject: `Your CSSC Verification Code: ${code}`,
        textContent: `Hello,\n\nYour verification code for "${event.title}" is: ${code}\n\nThis code expires in 10 minutes.\n\n— Computer Science Students Club (CSSC), University of Saïda`,
        htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
          <h2 style="color: #0e1e2e; margin-top: 0;">CSSC Event Verification</h2>
          <p style="color: #475569; font-size: 14px;">Use the 6-digit code below to confirm your registration for <strong>${safeEventTitle}</strong>:</p>
          <div style="background: #f1f5f9; border-radius: 12px; padding: 16px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0e3f82; margin: 20px 0;">
            ${code}
          </div>
          <p style="color: #64748b; font-size: 12px;">This code expires in 10 minutes. If you did not request it, you can ignore this message.</p>
        </div>
      `,
      }),
    });

    if (!sendRes.ok) {
      const providerError = await sendRes.json().catch(() => ({}));
      return NextResponse.json(
        {
          error: typeof providerError.message === 'string'
            ? `Brevo could not send the verification email: ${providerError.message}`
            : 'Brevo could not send the verification email. Check your API key, sender, and account status.',
        },
        { status: 502 }
      );
    }

    // Replace any old OTP for this email+event and save
    records.otp_records = records.otp_records.filter(
      (r) => !(r.email === rawEmail && r.event_id === id)
    );
    records.otp_records.push({
      email: rawEmail,
      event_id: id,
      code_hash: codeHash,
      salt,
      created_at: now,
      expires_at: now + 10 * 60 * 1000, // 10 minutes
      attempts: 0,
    });
    const resendCount = resendRecord ? resendRecord.resend_count + 1 : 0;
    const resendDelaySeconds = Math.min(30 * (resendCount + 1), 90);
    records.otp_resend_records = records.otp_resend_records.filter((record) => record.key !== resendKey);
    records.otp_resend_records.push({
      key: resendKey,
      resend_count: resendCount,
      resend_available_at: now + resendDelaySeconds * 1000,
      updated_at: now,
    });
    records.otp_rate_records.push({ ip: clientIp, created_at: now });
    if (!saveAntiSpamRecords(records)) {
      return NextResponse.json({ error: 'The verification code could not be stored. Please try again later.' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Verification code sent to ${rawEmail}.`,
      resend_after_seconds: resendDelaySeconds,
    });
  } catch (err) {
    console.error('Error sending OTP:', err);
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to send verification code' },
      { status: 500 }
    );
  }
}
