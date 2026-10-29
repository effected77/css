import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface Event {
  title: string;
  date: string;
  duration_days: number;
  location: string;
  description: string;
  folder: string;
  [key: string]: any; // Allow additional properties
}

export async function GET() {
  try {
    // Read events from events.json - this ensures consistency with event detail API
    const eventsFilePath = path.join(process.cwd(), 'src', 'events.json');
    const eventsContent = fs.readFileSync(eventsFilePath, 'utf8');
    const eventsData = JSON.parse(eventsContent);
    
    // Path to assets directory for images
    const assetsDir = path.join(process.cwd(), 'src', 'assets');
    
    // Process each event, adding images from asset folders
    const events = eventsData.events.map((event: Event, index: number) => {
      // Add images from the event's asset folder
      let images: string[] = [];
      try {
        const folderPath = path.join(assetsDir, event.folder);
        if (fs.existsSync(folderPath)) {
          const files = fs.readdirSync(folderPath);
          const imageFiles = files.filter(file => /\.(jpg|jpeg|png|webp)$/i.test(file));
          images = imageFiles.map(file => `/assets/${event.folder}/${file}`);
        }
      } catch (error) {
        console.error(`Error reading images for event ${event.title}:`, error);
      }
      
      // Return event with consistent ID and added images
      return {
        ...event,
        id: String(index), // Consistent ID assignment based on position in events.json
        images
      };
    });
    
    return NextResponse.json(events);
  } catch (error) {
    console.error('Error reading events data:', error);
    return NextResponse.json({ error: 'Failed to load events' }, { status: 500 });
  }
}
