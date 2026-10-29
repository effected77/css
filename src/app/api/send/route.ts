import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Hardcoded API key - Note: This is not a security best practice
// but is being used for simplicity in this specific case
const HARDCODED_API_KEY = 're_Bb41hdrZ_2iP9BfP683XA8vuiZJFTwL4Q';

// Initialize Resend with API key - using hardcoded key if env variable is not available
const resendApiKey = process.env.RESEND_API_KEY || HARDCODED_API_KEY;

// We don't need this console error during build time as it's expected
// if (!resendApiKey) {
//   console.error('RESEND_API_KEY environment variable is not set');
// }

// Create Resend instance with the API key
const resend = new Resend(resendApiKey);

// Define expected request body type
interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

// Rate limiting implementation
// Store IP addresses and their request timestamps
const ipRequests = new Map<string, number[]>();

// Rate limit configuration
const RATE_LIMIT_MAX_REQUESTS = 3; // Max requests per time window
const RATE_LIMIT_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// Check if an IP has exceeded rate limits
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const requests = ipRequests.get(ip) || [];
  
  // Filter out requests older than the time window
  const recentRequests = requests.filter(time => now - time < RATE_LIMIT_WINDOW_MS);
  
  // Update the requests for this IP
  ipRequests.set(ip, recentRequests);
  
  // Check if rate limit is exceeded
  return recentRequests.length >= RATE_LIMIT_MAX_REQUESTS;
}

// Add a request timestamp for an IP
function trackRequest(ip: string): void {
  const now = Date.now();
  const requests = ipRequests.get(ip) || [];
  requests.push(now);
  ipRequests.set(ip, requests);
}

export async function POST(request: Request) {
  try {
    // Get client IP (in production this would rely on request headers like x-forwarded-for)
    const ip = request.headers.get('x-forwarded-for') || 'unknown-ip';
    
    // Check rate limiting
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }
    
    // Parse and validate the request body
    const body = await request.json();
    const { name, email, message } = body as ContactFormData;
    
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email and message are required' },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address' },
        { status: 400 }
      );
    }
    
    // Check for suspicious content in the message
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
    
    // Check message length to prevent abuse
    if (message.length > 2000) {
      return NextResponse.json(
        { error: 'Message is too long. Please limit to 2000 characters.' },
        { status: 400 }
      );
    }
    
    // Track this request for rate limiting
    trackRequest(ip);
    
    // Send email using Resend API
    // NOTE: The Resend API type definition requires 'replyTo' (camelCase) not 'reply_to' (snake_case)
    const data = await resend.emails.send({
      from: 'CSSC Contact <onboarding@resend.dev>',
      to: ['computersciencesc16@gmail.com'], // Club's official email
      subject: `New contact form submission from ${name}`,
      replyTo: email, // Fixed property name to match Resend's TypeScript type definition
      text: `
Name: ${name}
Email: ${email}
Message: ${message}
      `,
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
} 