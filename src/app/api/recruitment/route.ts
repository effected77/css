import { NextResponse } from 'next/server';
import { getRecruitmentData, saveRecruitmentData, RecruitmentApplication } from '@/utils/recruitmentStorage';
import { isAdminRequest } from '@/utils/adminAuth';
import { getAntiSpamSettings } from '@/utils/antiSpam';
import { verifyTurnstileToken } from '@/utils/turnstile';

export async function GET(request: Request) {
  const data = getRecruitmentData();
  const { searchParams } = new URL(request.url);
  const isAdmin = searchParams.get('admin') === 'true';
  if (isAdmin && !isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // If public, just return status and basic info
  if (!isAdmin) {
    return NextResponse.json({
      is_open: data.is_open,
      turnstile_enabled: getAntiSpamSettings().turnstile_enabled,
    });
  }

  // Admin gets full applications list
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const data = getRecruitmentData();

    if (!data.is_open) {
      return NextResponse.json(
        { error: 'Registration is currently closed. Follow our social media to know when recruitment opens.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { full_name, degree, email, phone, bio, interests, motivation, portfolio } = body;
    if (getAntiSpamSettings().turnstile_enabled) {
      const captcha = await verifyTurnstileToken(body.turnstileToken, 'join');
      if (!captcha.configured) {
        return NextResponse.json({ error: 'Bot protection is not configured on this server.' }, { status: 503 });
      }
      if (!captcha.valid) {
        return NextResponse.json({ error: 'Complete the security check and try again.' }, { status: 400 });
      }
    }

    if (!full_name || !full_name.trim()) {
      return NextResponse.json({ error: 'Full name is required' }, { status: 400 });
    }
    if (!degree || !degree.trim()) {
      return NextResponse.json({ error: 'Degree / level is required' }, { status: 400 });
    }
    if (!email || !email.trim()) {
      return NextResponse.json({ error: 'Email address is required' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    const newApp: RecruitmentApplication = {
      id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      full_name: full_name.trim(),
      degree: degree.trim(),
      email: email.trim(),
      phone: (phone || '').trim(),
      bio: (bio || '').trim(),
      interests: (interests || '').trim(),
      motivation: (motivation || '').trim(),
      portfolio: (portfolio || '').trim(),
      created_at: new Date().toISOString(),
      status: 'pending',
    };

    data.applications.unshift(newApp);
    saveRecruitmentData(data);

    return NextResponse.json({
      success: true,
      message: 'Your registration application has been submitted successfully!',
      applicationId: newApp.id,
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to submit application' },
      { status: 500 }
    );
  }
}

// Admin toggle recruitment open/closed
export async function PUT(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const { is_open } = body;

    const data = getRecruitmentData();
    data.is_open = typeof is_open === 'boolean' ? is_open : !data.is_open;
    saveRecruitmentData(data);

    return NextResponse.json({
      success: true,
      is_open: data.is_open,
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to update recruitment status' },
      { status: 500 }
    );
  }
}

// Save an applicant decision without removing the application from the log.
export async function PATCH(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const id = typeof body.id === 'string' ? body.id : '';
    const status = body.status;
    const memberId = Number(body.member_id);

    if (!id || (status !== 'accepted' && status !== 'declined' && status !== 'history' && status !== 'active')) {
      return NextResponse.json({ error: 'A valid application ID and decision are required.' }, { status: 400 });
    }
    if (status === 'accepted' && (!Number.isInteger(memberId) || memberId < 1)) {
      return NextResponse.json({ error: 'Set up the member before accepting this application.' }, { status: 400 });
    }

    const data = getRecruitmentData();
    const application = data.applications.find((item) => item.id === id);
    if (!application) return NextResponse.json({ error: 'Application not found.' }, { status: 404 });

    application.status = status;
    application.reviewed_at = new Date().toISOString();
    if (status === 'accepted') application.member_id = memberId;
    else delete application.member_id;

    if (!saveRecruitmentData(data)) {
      return NextResponse.json({ error: 'Could not save the recruitment decision.' }, { status: 500 });
    }
    return NextResponse.json({ success: true, application });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to save recruitment decision.' },
      { status: 500 }
    );
  }
}

// Admin delete an application
export async function DELETE(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Application ID is required' }, { status: 400 });
    }

    const data = getRecruitmentData();
    const target = data.applications.find((application) => application.id === id);
    if (!target) return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    if (target.status === 'accepted' || target.status === 'declined') {
      return NextResponse.json(
        { error: 'Reviewed applications stay in the recruitment decision history.' },
        { status: 409 }
      );
    }
    const initLen = data.applications.length;
    data.applications = data.applications.filter((a) => a.id !== id);

    if (data.applications.length === initLen) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    saveRecruitmentData(data);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to delete application' },
      { status: 500 }
    );
  }
}
