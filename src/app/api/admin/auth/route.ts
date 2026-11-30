import { NextResponse } from 'next/server';
import { adminCookieName, adminSessionMaxAge, createAdminSession, isAdminRequest } from '@/utils/adminAuth';

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true });
}

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    const expectedPassword = process.env.ADMIN_PASSWORD;
    if (!expectedPassword) {
      return NextResponse.json({ error: 'Admin login is not configured on this server.' }, { status: 503 });
    }

    const valid = typeof username === 'string' && username.trim().toLowerCase() === 'admincssc'
      && typeof password === 'string' && password.length <= 256 && password === expectedPassword;
    if (!valid) return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 });

    const token = createAdminSession();
    if (!token) return NextResponse.json({ error: 'Admin login is not configured on this server.' }, { status: 503 });

    const response = NextResponse.json({
      success: true,
      user: {
        username: 'admincssc',
        name: 'CSSC Board Administrator',
        role: 'Executive Member',
        university: 'University of Saida Dr. Moulay Tahar',
      },
    });
    response.cookies.set(adminCookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: adminSessionMaxAge,
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(adminCookieName, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
  return response;
}
