import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import fs from 'fs';
import path from 'path';
import { isSmtpConfigured, sendSmtpMail } from '@/utils/smtp';

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

export interface StoredMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
  read: boolean;
}

const MESSAGES_FILE = path.join(process.cwd(), 'src', 'messages.json');

function getStoredMessages(): StoredMessage[] {
  try {
    if (!fs.existsSync(MESSAGES_FILE)) {
      fs.writeFileSync(MESSAGES_FILE, '[]', 'utf8');
      return [];
    }
    const data = fs.readFileSync(MESSAGES_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading messages file:', err);
    return [];
  }
}

function saveStoredMessages(messages: StoredMessage[]): boolean {
  try {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error saving messages file:', err);
    return false;
  }
}

// Rate limiting implementation
const ipRequests = new Map<string, number[]>();
const RATE_LIMIT_MAX_REQUESTS = 5; // Allow reasonable submissions
const RATE_LIMIT_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const requests = ipRequests.get(ip) || [];
  const recentRequests = requests.filter(time => now - time < RATE_LIMIT_WINDOW_MS);
  ipRequests.set(ip, recentRequests);
  return recentRequests.length >= RATE_LIMIT_MAX_REQUESTS;
}

function trackRequest(ip: string): void {
  const now = Date.now();
  const requests = ipRequests.get(ip) || [];
  requests.push(now);
  ipRequests.set(ip, requests);
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown-ip';
    
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }
    
    const body = await request.json();
    const { name, email, message } = body as ContactFormData;
    
    if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string' || !name.trim() || !email.trim() || !message.trim()) {
      return NextResponse.json(
        { error: 'Name, email and message are required' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim()) || name.length > 120 || email.length > 254) {
      return NextResponse.json(
        { error: 'Please provide a valid email address' },
        { status: 400 }
      );
    }
    
    const spamKeywords = ['casino', 'viagra', 'lottery', 'prescription', 'free money', 'buy now'];
    const containsSpamKeywords = spamKeywords.some(keyword => 
      message.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (containsSpamKeywords) {
      return NextResponse.json(
        { error: 'Your message was flagged as potential spam. Please modify and try again.' },
        { status: 400 }
      );
    }
    
    if (message.length > 2000) {
      return NextResponse.json(
        { error: 'Message is too long. Please limit to 2000 characters.' },
        { status: 400 }
      );
    }
    
    trackRequest(ip);

    // Save message locally in messages.json for the admin panel
    const existingMessages = getStoredMessages();
    const newMessage: StoredMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      created_at: new Date().toISOString(),
      read: false,
    };

    existingMessages.unshift(newMessage);
    saveStoredMessages(existingMessages);

    // Prefer the configured university SMTP relay, then use Resend as a fallback.
    let emailResult = null;
    try {
      if (isSmtpConfigured()) {
        try {
          emailResult = await sendSmtpMail({
            to: 'computersciencesc16@gmail.com',
            subject: `New contact form submission from ${name.trim()}`,
            replyTo: email.trim(),
            text: `Name: ${name.trim()}\nEmail: ${email.trim()}\n\nMessage:\n${message.trim()}\n`,
          });
        } catch (smtpErr) {
          console.warn('SMTP delivery failed:', (smtpErr as Error).message);
        }
      }
      if (!emailResult && resend) {
        emailResult = await resend.emails.send({
          from: 'CSSC Contact <onboarding@resend.dev>',
          to: ['computersciencesc16@gmail.com'],
          subject: `New contact form submission from ${name.trim()}`,
          replyTo: email.trim(),
          text: `Name: ${name.trim()}\nEmail: ${email.trim()}\n\nMessage:\n${message.trim()}\n`,
        });
      }
    } catch (emailErr) {
      console.warn('Email delivery skipped or encountered an error:', (emailErr as Error).message);
    }

    return NextResponse.json({
      success: true,
      message: 'Message delivered and recorded successfully!',
      storedId: newMessage.id,
      emailResult,
    });
  } catch (error) {
    console.error('Error handling contact submission:', error);
    return NextResponse.json(
      { error: (error as Error).message || 'Server error processing message' },
      { status: 500 }
    );
  }
}
