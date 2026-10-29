import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Path to upcoming event directory
    const upcomingEventDir = path.join(process.cwd(), 'src', 'assets', 'upcomingevent');
    
    // Read the description.txt file
    const descriptionPath = path.join(upcomingEventDir, 'description.txt');
    let description = '';
    
    if (fs.existsSync(descriptionPath)) {
      description = fs.readFileSync(descriptionPath, 'utf8');
    }
    
    // Get the image file path
    const imageFiles = fs.readdirSync(upcomingEventDir).filter(file => 
      /\.(jpg|jpeg|png|webp)$/i.test(file)
    );
    
    const imagePath = imageFiles.length > 0 
      ? `/assets/upcomingevent/${imageFiles[0]}` 
      : null;
    
    // Extract event metadata from the description text
    let title = "Upcoming Event";
    let eventDate = new Date(); // Default to today
    let location = "Faculty of MIT Rooms";
    
    // Try to extract date information from description
    const dateMatch = description.match(/date\s+(\d+)\s+([a-zA-Z]+)\s+(\d{4})/i);
    if (dateMatch) {
      const day = parseInt(dateMatch[1]);
      const month = dateMatch[2];
      const year = parseInt(dateMatch[3]);
      
      // Convert month name to month index
      const monthMap: { [key: string]: number } = {
        january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
        july: 6, august: 7, september: 8, october: 9, november: 10, december: 11
      };
      
      const monthIndex = monthMap[month.toLowerCase()];
      if (monthIndex !== undefined) {
        eventDate = new Date(year, monthIndex, day);
      }
    }
    
    // Try to extract event title
    const titleMatch = description.match(/This is ([^\n]+?)(?=\s+in date|$)/i);
    if (titleMatch) {
      title = titleMatch[1];
    }
    
    const upcomingEvent = {
      id: "upcoming", // Add an ID to make it compatible with the Event interface
      title: title,
      date: eventDate.toISOString(),
      location: location,
      description: description,
      images: imagePath ? [imagePath] : []
    };
    
    return NextResponse.json(upcomingEvent);
  } catch (error) {
    console.error('Error reading upcoming event data:', error);
    return NextResponse.json({ error: 'Failed to load upcoming event' }, { status: 500 });
  }
}
