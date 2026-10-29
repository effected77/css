interface Event {
  id: string
  title: string
  date: string
  time: string
  description: string
  image?: string
  location?: string
  organizer?: string
}

const events: Event[] = [
  {
    id: 'tech-talk-ai',
    title: 'Tech Talk: AI in Modern Software Development',
    date: 'May 15, 2025',
    time: '3:00 PM - 4:30 PM',
    description:
      'Join us for an exciting discussion about the role of AI in modern software development. Learn about the latest trends and practical applications.\n\nThis talk will cover key topics including:\n- Current state of AI in development\n- Popular AI tools and frameworks\n- Ethical considerations\n- Future trends and opportunities\n\nWhether you\'re a beginner curious about AI or an experienced developer looking to expand your skillset, this talk will provide valuable insights for your journey in tech.',
    image: '/events/tech-talk.jpg',
    location: 'Computer Science Building, Room 301',
    organizer: 'Dr. Sarah Johnson',
  },
  {
    id: 'coding-workshop-react',
    title: 'Coding Workshop: Building Web Apps with React',
    date: 'May 20, 2025',
    time: '2:00 PM - 5:00 PM',
    description:
      'Hands-on workshop where you\'ll learn to build modern web applications using React. Perfect for beginners and intermediate developers.\n\nWhat to bring:\n- Laptop with Node.js installed\n- Basic knowledge of JavaScript\n- Your enthusiasm for learning!\n\nDuring this 3-hour session, we\'ll walk through creating a complete React application from scratch. You\'ll learn component architecture, state management, and how to integrate with APIs.',
    location: 'Innovation Hub, Workshop Room B',
    organizer: 'Prof. Michael Chen',
  },
  {
    id: 'hackathon-innovation',
    title: 'Hackathon: Innovation Challenge',
    date: 'June 1-2, 2025',
    time: '9:00 AM - 6:00 PM',
    description:
      '48-hour hackathon to solve real-world problems. Form teams, code solutions, and win exciting prizes!\n\nChallenge themes:\n- Sustainability\n- Education Technology\n- Health & Wellness\n- Smart Cities\n\nParticipants will have access to mentors from industry and academia throughout the event. Food and refreshments will be provided. Don\'t miss this opportunity to showcase your skills, network with peers and industry professionals, and potentially win amazing prizes!',
    image: '/events/hackathon.jpg',
    location: 'Student Union, Grand Hall',
    organizer: 'CS Student Society',
  },
];

export default events;
