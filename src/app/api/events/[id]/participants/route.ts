import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';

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
    const { name, degree, email, caption } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Participant name is required' }, { status: 400 });
    }

    if (!degree || typeof degree !== 'string' || !degree.trim()) {
      return NextResponse.json({ error: 'Academic degree / level is required' }, { status: 400 });
    }

    const rawEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address or leave it empty' }, { status: 400 });
    }

    const cleanCaption = typeof caption === 'string' ? caption.trim().slice(0, 300) : '';

    const newParticipant = {
      id: `part_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: name.trim(),
      degree: degree.trim(),
      email: rawEmail,
      caption: cleanCaption,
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
