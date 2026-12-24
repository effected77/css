import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { calculateEventStatus } from '@/utils/algiersTime';
import { isAdminRequest } from '@/utils/adminAuth';
import { getEventRegistrationFields, sanitizeRegistrationFields } from '@/utils/registrationForm';
import { listEventMedia, saveEventMediaOrder } from '@/utils/eventMedia';
import { deleteAssetFolder, deleteLocalAssetUrl, stripUrlQuery } from '@/utils/mediaCleanup';

interface EventItem {
  title: string;
  date: string;
  duration_days: number;
  location: string;
  description: string;
  folder?: string;
  status?: 'upcoming' | 'started' | 'completed' | 'unspecified';
  [key: string]: any;
}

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
    const eventsContent = fs.readFileSync(eventsFilePath, 'utf8');
    const eventsData = JSON.parse(eventsContent);

    const eventIndex = parseInt(id);
    if (isNaN(eventIndex) || eventIndex < 0 || eventIndex >= eventsData.events.length) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const event = eventsData.events[eventIndex];
    const folder = event.folder || '';

    const assetsDir = path.join(process.cwd(), 'src', 'assets');
    let images: string[] = [];

    if (folder) {
      try {
        const folderPath = path.join(assetsDir, folder);
        if (fs.existsSync(folderPath)) {
          images = listEventMedia(folderPath).map(file => `/assets/${folder}/${file}`);
        }
      } catch (error) {
        console.error('Error reading event archive media:', error);
      }
    }

    // Automatically calculate status based on Africa/Algiers timezone
    const status = calculateEventStatus(
      event.date,
      event.start_time,
      event.duration_days !== undefined ? Number(event.duration_days) : 0,
      event.status
    );

    return NextResponse.json({
      id,
      title: event.title,
      date: event.date,
      type: event.type || 'unclassified',
      start_time: event.start_time || '',
      duration_days: event.duration_days !== undefined ? Number(event.duration_days) : 0,
      location: event.location,
      description: event.description,
      folder: event.folder,
      status,
      images,
      registration_enabled: Boolean(event.registration_enabled),
      registration_type: event.registration_type === 'external' ? 'external' : 'onsite',
      registration_url: typeof event.registration_url === 'string' ? event.registration_url : '',
      max_seats: event.max_seats !== undefined ? Math.max(1, Number(event.max_seats) || 60) : 60,
      registration_fields: getEventRegistrationFields(event),
      registered_participant_count: (event.registered_participants || []).length,
    });
  } catch (error) {
    console.error('Error fetching event:', error);
    return NextResponse.json({ error: 'Failed to load event' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const eventIndex = parseInt(id);

    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    if (!fs.existsSync(eventsFilePath)) {
      return NextResponse.json({ error: 'Events file not found' }, { status: 404 });
    }

    const content = fs.readFileSync(eventsFilePath, 'utf8');
    const eventsData = JSON.parse(content);

    if (isNaN(eventIndex) || eventIndex < 0 || eventIndex >= eventsData.events.length) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const current = eventsData.events[eventIndex];
    eventsData.events[eventIndex] = {
      ...current,
      title: body.title !== undefined ? body.title : current.title,
      date: body.date !== undefined ? body.date : current.date,
      type: body.type !== undefined ? body.type : (current.type || 'unclassified'),
      start_time: body.start_time !== undefined ? (typeof body.start_time === 'string' ? body.start_time.trim() : '') : (current.start_time || ''),
      duration_days: body.duration_days !== undefined ? (body.duration_days === '' ? 0 : Math.max(0, Number(body.duration_days))) : (current.duration_days || 0),
      location: body.location !== undefined ? body.location : current.location,
      description: body.description !== undefined ? body.description : current.description,
      folder: body.folder !== undefined ? body.folder : current.folder,
      status: body.status !== undefined ? body.status : current.status,
      registration_enabled: body.registration_enabled !== undefined ? Boolean(body.registration_enabled) : (current.registration_enabled || false),
      registration_type:
        body.registration_type !== undefined
          ? (body.registration_type === 'external' ? 'external' : 'onsite')
          : (current.registration_type === 'external' ? 'external' : 'onsite'),
      registration_url:
        body.registration_url !== undefined
          ? (typeof body.registration_url === 'string' ? body.registration_url.trim() : '')
          : (typeof current.registration_url === 'string' ? current.registration_url : ''),
      max_seats:
        body.max_seats !== undefined && body.max_seats !== ''
          ? Math.max(1, Math.floor(Number(body.max_seats)) || 60)
          : current.max_seats !== undefined
          ? current.max_seats
          : 60,
      registration_fields:
        body.registration_fields !== undefined
          ? sanitizeRegistrationFields(body.registration_fields)
          : current.registration_fields,
      registered_participants: current.registered_participants || [],
    };

    fs.writeFileSync(eventsFilePath, JSON.stringify(eventsData, null, 2), 'utf8');

    const updatedFolder = eventsData.events[eventIndex]?.folder;
    if (updatedFolder && Array.isArray(body.media_order)) {
      const folderPath = path.join(process.cwd(), 'src', 'assets', updatedFolder);
      if (fs.existsSync(folderPath)) {
        saveEventMediaOrder(folderPath, body.media_order);
      }
    }

    if (Array.isArray(body.images) && Array.isArray(current.images)) {
      const nextSet = new Set(body.images.map((u: unknown) => stripUrlQuery(typeof u === 'string' ? u : '')));
      for (const prevImg of current.images) {
        if (typeof prevImg === 'string' && !nextSet.has(stripUrlQuery(prevImg))) {
          deleteLocalAssetUrl(prevImg);
        }
      }
    }

    return NextResponse.json({
      success: true,
      event: {
        ...eventsData.events[eventIndex],
        id,
      },
    });
  } catch (error) {
    console.error('Error updating event:', error);
    return NextResponse.json({ error: 'Failed to update event' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const eventIndex = parseInt(id);

    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    if (!fs.existsSync(eventsFilePath)) {
      return NextResponse.json({ error: 'Events file not found' }, { status: 404 });
    }

    const content = fs.readFileSync(eventsFilePath, 'utf8');
    const eventsData = JSON.parse(content);

    if (isNaN(eventIndex) || eventIndex < 0 || eventIndex >= eventsData.events.length) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const removed = eventsData.events.splice(eventIndex, 1);

    fs.writeFileSync(eventsFilePath, JSON.stringify(eventsData, null, 2), 'utf8');

    const removedEvent = removed[0];
    if (Array.isArray(removedEvent?.images)) {
      for (const img of removedEvent.images) {
        if (typeof img === 'string') deleteLocalAssetUrl(img);
      }
    }
    if (typeof removedEvent?.folder === 'string' && removedEvent.folder.trim()) {
      const safeFolder = removedEvent.folder.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
      const reservedFolders = new Set(['articles', 'quizzes', 'members']);
      const stillUsed = eventsData.events.some(
        (ev: EventItem) =>
          typeof ev.folder === 'string' &&
          ev.folder.trim().replace(/[^a-zA-Z0-9_-]/g, '_') === safeFolder
      );
      if (safeFolder && !reservedFolders.has(safeFolder) && !stillUsed) {
        deleteAssetFolder(safeFolder);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Event deleted successfully',
      event: removed[0],
    });
  } catch (error) {
    console.error('Error deleting event:', error);
    return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 });
  }
}
