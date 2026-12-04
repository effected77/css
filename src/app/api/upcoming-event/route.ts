import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { calculateEventStatus } from '@/utils/algiersTime';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    if (!fs.existsSync(eventsFilePath)) {
      return NextResponse.json({ error: 'Events file not found' }, { status: 404 });
    }

    const content = fs.readFileSync(eventsFilePath, 'utf8');
    const eventsData = JSON.parse(content);
    const assetsDir = path.join(process.cwd(), 'src', 'assets');

    const allEvents = (eventsData.events || []).map((event: any, index: number) => {
      let images: string[] = [];
      if (event.folder) {
        try {
          const folderPath = path.join(assetsDir, event.folder);
          if (fs.existsSync(folderPath)) {
            const files = fs.readdirSync(folderPath);
            const imageFiles = files.filter((file) => /\.(jpg|jpeg|png|webp)$/i.test(file));
            images = imageFiles.map((file) => `/assets/${event.folder}/${file}`);
          }
        } catch (err) {
          console.error(`Error reading images for event ${event.title}:`, err);
        }
      }

      const status = calculateEventStatus(
        event.date,
        event.start_time,
        event.duration_days !== undefined ? Number(event.duration_days) : 0,
        event.status
      );

      return {
        ...event,
        type: event.type || 'unclassified',
        duration_days: event.duration_days !== undefined ? Number(event.duration_days) : 0,
        id: String(index),
        status,
        images,
      };
    });

    // Filter upcoming or started events
    const upcomingEvents = allEvents.filter(
      (ev: any) => ev.status === 'upcoming' || ev.status === 'started'
    );

    // Sort chronologically ascending
    upcomingEvents.sort(
      (a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    if (upcomingEvents.length === 0) {
      return NextResponse.json({ error: 'No upcoming events found' }, { status: 404 });
    }

    // Return the upcoming event and the list of upcoming events
    const primary = upcomingEvents[0];
    return NextResponse.json({
      ...primary,
      upcomingList: upcomingEvents,
    });
  } catch (error) {
    console.error('Error reading upcoming event data:', error);
    return NextResponse.json({ error: 'Failed to load upcoming event' }, { status: 500 });
  }
}
