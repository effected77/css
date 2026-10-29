import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Read events from events.json
    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    const eventsContent = fs.readFileSync(eventsFilePath, 'utf8');
    const eventsData = JSON.parse(eventsContent);
    
    // Convert the id param to a number and validate
    const eventIndex = parseInt(params.id);
    if (isNaN(eventIndex) || eventIndex < 0 || eventIndex >= eventsData.events.length) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }
    
    // Get the event from the events.json data
    const event = eventsData.events[eventIndex];
    const folder = event.folder;
    
    // Path to assets folder for this event
    const assetsDir = path.join(process.cwd(), 'src', 'assets');
    const folderPath = path.join(assetsDir, folder);
    
    // Get images from the event's folder
    let images: string[] = [];
    try {
      if (fs.existsSync(folderPath)) {
        const files = fs.readdirSync(folderPath);
        images = files
          .filter(file => /\.(jpg|jpeg|png|webp)$/i.test(file))
          .map(file => `/assets/${folder}/${file}`);
      }
    } catch (error) {
      console.error('Error reading event images:', error);
    }
    
    // Return event data with images and description from events.json
    return NextResponse.json({
      id: params.id,
      title: event.title,
      date: event.date,
      duration_days: event.duration_days || 1, // Use the duration from events.json
      location: event.location,
      description: event.description, // Use the description from events.json
      folder: event.folder,
      images
    });
  } catch (error) {
    console.error('Error fetching event data:', error);
    return NextResponse.json({ error: 'Failed to load event' }, { status: 500 });
  }
}
