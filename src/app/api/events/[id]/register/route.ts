import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { calculateEventStatus } from '@/utils/algiersTime';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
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
    });
  } catch (error) {
    console.error('Error fetching event registration info:', error);
    return NextResponse.json({ error: 'Failed to load event' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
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

    const body = await request.json();
    const { name, degree, email } = body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json({ error: 'Please enter a valid full name.' }, { status: 400 });
    }

    if (!degree || typeof degree !== 'string' || degree.trim().length < 2) {
      return NextResponse.json({ error: 'Please enter your academic degree / level (e.g. L2 Informatique).' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
      return NextResponse.json({ error: 'Please enter a valid university email address.' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const participants = event.registered_participants || [];

    // Check for duplicate registration
    const alreadyRegistered = participants.some(
      (p: any) => (p.email || '').toLowerCase() === normalizedEmail
    );

    if (alreadyRegistered) {
      return NextResponse.json(
        { error: 'You are already registered for this event with this email address.' },
        { status: 409 }
      );
    }

    const newParticipant = {
      id: `part_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: name.trim(),
      degree: degree.trim(),
      email: normalizedEmail,
      registered_at: new Date().toISOString(),
    };

    if (!event.registered_participants) {
      event.registered_participants = [];
    }

    event.registered_participants.push(newParticipant);

    fs.writeFileSync(eventsFilePath, JSON.stringify(eventsData, null, 2), 'utf8');

    return NextResponse.json({
      success: true,
      message: 'Registration confirmed successfully!',
      eventTitle: event.title,
      participant: newParticipant,
    });
  } catch (error) {
    console.error('Error registering for event:', error);
    return NextResponse.json({ error: 'Failed to process registration' }, { status: 500 });
  }
}
