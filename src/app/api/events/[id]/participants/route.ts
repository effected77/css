import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';
import { getEventRegistrationFields } from '@/utils/registrationForm';

// GET participants for a specific event (Admin view)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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

    return NextResponse.json({
      success: true,
      id,
      eventTitle: event.title,
      date: event.date,
      registration_enabled: Boolean(event.registration_enabled),
      registration_fields: getEventRegistrationFields(event),
      participants: event.registered_participants || [],
    });
  } catch (error) {
    console.error('Error fetching event participants:', error);
    return NextResponse.json({ error: 'Failed to load participants' }, { status: 500 });
  }
}

// POST: Admin manually adds a participant to this specific event
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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
    const body = await request.json();
    const fields = getEventRegistrationFields(event);
    const rawValues: Record<string, unknown> =
      body && typeof body.values === 'object' && body.values !== null
        ? body.values
        : body;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanedValues: Record<string, string> = {};
    let primaryEmail = '';

    for (const field of fields) {
      const raw = rawValues[field.id];
      const val = typeof raw === 'string' ? raw.trim() : '';

      if (field.type === 'email' && val.length > 0 && !emailRegex.test(val)) {
        return NextResponse.json(
          { error: `Please enter a valid email address for "${field.label}" or leave it empty` },
          { status: 400 }
        );
      }

      const normalized = field.type === 'email' ? val.toLowerCase() : val;
      cleanedValues[field.id] = normalized;
      if (field.type === 'email' && !primaryEmail && normalized) {
        primaryEmail = normalized;
      }
    }

    // Also pick up legacy top-level email if not matched by a field
    if (!primaryEmail && typeof body.email === 'string' && body.email.trim()) {
      const legacyEmail = body.email.trim().toLowerCase();
      if (!emailRegex.test(legacyEmail)) {
        return NextResponse.json(
          { error: 'Please enter a valid email address or leave it empty' },
          { status: 400 }
        );
      }
      primaryEmail = legacyEmail;
    }

    const cleanCaption = typeof body.caption === 'string' ? body.caption.trim().slice(0, 300) : '';

    // All fields are optional for Admin, EXCEPT submitting an empty object on all fields
    const hasAnyValue =
      Object.values(cleanedValues).some((v) => v.length > 0) ||
      (typeof body.name === 'string' && body.name.trim().length > 0) ||
      (typeof body.degree === 'string' && body.degree.trim().length > 0) ||
      primaryEmail.length > 0 ||
      cleanCaption.length > 0;

    if (!hasAnyValue) {
      return NextResponse.json(
        { error: 'Please fill in at least one field before adding an attendee.' },
        { status: 400 }
      );
    }

    const resolvedName =
      cleanedValues.name ||
      (typeof body.name === 'string' ? body.name.trim() : '') ||
      cleanedValues[fields.find((f) => f.type === 'text')?.id || ''] ||
      '';
    const resolvedDegree =
      cleanedValues.degree ||
      (typeof body.degree === 'string' ? body.degree.trim() : '') ||
      '';

    const newParticipant = {
      id: `part_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: resolvedName,
      degree: resolvedDegree,
      email: primaryEmail,
      caption: cleanCaption,
      custom_fields: cleanedValues,
      registered_at: new Date().toISOString(),
    };

    if (!event.registered_participants) {
      event.registered_participants = [];
    }

    event.registered_participants.push(newParticipant);

    fs.writeFileSync(eventsFilePath, JSON.stringify(eventsData, null, 2), 'utf8');

    return NextResponse.json({
      success: true,
      message: 'Participant registered successfully',
      participant: newParticipant,
      total: event.registered_participants.length,
    });
  } catch (error) {
    console.error('Error adding participant:', error);
    return NextResponse.json({ error: 'Failed to add participant' }, { status: 500 });
  }
}

// DELETE: Admin removes a participant from this specific event
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { searchParams } = new URL(request.url);
    let participantId = searchParams.get('participantId');

    if (!participantId) {
      const body = await request.json().catch(() => ({}));
      participantId = body.participantId || body.id;
    }

    if (!participantId) {
      return NextResponse.json({ error: 'Participant ID is required' }, { status: 400 });
    }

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
    const initialCount = (event.registered_participants || []).length;

    event.registered_participants = (event.registered_participants || []).filter(
      (p: any) => p.id !== participantId
    );

    if (event.registered_participants.length === initialCount) {
      return NextResponse.json({ error: 'Participant not found in this event' }, { status: 404 });
    }

    fs.writeFileSync(eventsFilePath, JSON.stringify(eventsData, null, 2), 'utf8');

    return NextResponse.json({
      success: true,
      message: 'Participant removed successfully',
      total: event.registered_participants.length,
    });
  } catch (error) {
    console.error('Error removing participant:', error);
    return NextResponse.json({ error: 'Failed to delete participant' }, { status: 500 });
  }
}
