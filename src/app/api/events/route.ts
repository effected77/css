import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { calculateEventStatus } from '@/utils/algiersTime';
import { isAdminRequest } from '@/utils/adminAuth';
import { getEventRegistrationFields, sanitizeRegistrationFields } from '@/utils/registrationForm';
import { listEventMedia, saveEventMediaOrder } from '@/utils/eventMedia';

export const dynamic = 'force-dynamic';

interface EventItem {
  title: string;
  date: string;
  type?: 'workshop' | 'bootcamp' | 'news' | 'unclassified';
  start_time?: string;
  duration_days: number;
  location: string;
  description: string;
  folder?: string;
  status?: 'upcoming' | 'started' | 'completed' | 'unspecified';
  registration_enabled?: boolean;
  registration_fields?: any[];
  registration_code?: string;
  registered_participants?: Array<{
    id: string;
    name: string;
    degree: string;
    email: string;
    registered_at: string;
  }>;
  [key: string]: any;
}

export async function GET() {
  try {
    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    if (!fs.existsSync(eventsFilePath)) {
      return NextResponse.json({ events: [] });
    }
    const eventsContent = fs.readFileSync(eventsFilePath, 'utf8');
    const eventsData = JSON.parse(eventsContent);

    const assetsDir = path.join(process.cwd(), 'src', 'assets');

    const todayStr = new Date().toISOString().split('T')[0];

    const events = (eventsData.events || []).map((event: EventItem, index: number) => {
      let images: string[] = [];
      if (event.folder) {
        try {
          const folderPath = path.join(assetsDir, event.folder);
          if (fs.existsSync(folderPath)) {
            images = listEventMedia(folderPath).map(file => `/assets/${event.folder}/${file}`);
          }
        } catch (error) {
          console.error(`Error reading archive media for event ${event.title}:`, error);
        }
      }

      // Automatically calculate status based on Africa/Algiers timezone
      const status = calculateEventStatus(
        event.date,
        event.start_time,
        event.duration_days !== undefined ? Number(event.duration_days) : 0,
        event.status
      );

      return {
        ...event,
        registered_participants: undefined,
        registered_participant_count: (event.registered_participants || []).length,
        type: event.type || 'unclassified',
        start_time: event.start_time || '',
        duration_days: event.duration_days !== undefined ? Number(event.duration_days) : 0,
        id: String(index),
        status,
        images,
        max_seats: event.max_seats !== undefined ? Math.max(1, Number(event.max_seats) || 60) : 60,
        registration_fields: getEventRegistrationFields(event),
      };
    });

    return NextResponse.json(events);
  } catch (error) {
    console.error('Error reading events data:', error);
    return NextResponse.json({ error: 'Failed to load events' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const { title, date, type, start_time, duration_days, location, description, folder, status, registration_enabled, registration_type, registration_url, max_seats, registration_fields } = body;

    if (!title || !date) {
      return NextResponse.json({ error: 'Title and date are required' }, { status: 400 });
    }

    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    let eventsData = { events: [] as EventItem[] };

    if (fs.existsSync(eventsFilePath)) {
      const content = fs.readFileSync(eventsFilePath, 'utf8');
      eventsData = JSON.parse(content);
    }

    const newEvent: EventItem = {
      title,
      date, // ISO YYYY-MM-DD
      type: ['workshop', 'bootcamp', 'news', 'unclassified'].includes(type) ? type : 'unclassified',
      start_time: typeof start_time === 'string' && start_time.trim() ? start_time.trim() : '',
      duration_days: duration_days !== undefined && duration_days !== '' ? Math.max(0, Number(duration_days)) : 0,
      location: location || 'Faculty of MIT Rooms',
      description: description || '',
      folder: folder || '',
      status: status || 'upcoming',
      registration_enabled: Boolean(registration_enabled),
      registration_type: registration_type === 'external' ? 'external' : 'onsite',
      registration_url: typeof registration_url === 'string' ? registration_url.trim() : '',
      max_seats: max_seats !== undefined && max_seats !== '' ? Math.max(1, Math.floor(Number(max_seats)) || 60) : 60,
      registration_fields: registration_fields ? sanitizeRegistrationFields(registration_fields) : undefined,
      registered_participants: [],
    };

    eventsData.events.push(newEvent);

    fs.writeFileSync(eventsFilePath, JSON.stringify(eventsData, null, 2), 'utf8');

    let images: string[] = [];
    if (folder) {
      const folderPath = path.join(process.cwd(), 'src', 'assets', folder);
      if (fs.existsSync(folderPath)) {
        if (Array.isArray(body.media_order)) {
          saveEventMediaOrder(folderPath, body.media_order);
        }
        images = listEventMedia(folderPath).map((file) => `/assets/${folder}/${file}`);
      }
    }

    return NextResponse.json({
      success: true,
      event: {
        ...newEvent,
        id: String(eventsData.events.length - 1),
        images,
      },
    });
  } catch (error) {
    console.error('Error adding event:', error);
    return NextResponse.json({ error: 'Failed to add event' }, { status: 500 });
  }
}
