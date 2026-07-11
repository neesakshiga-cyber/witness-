export interface BibleVerse {
  book: string;
  chapter: number;
  verse: number;
  text: string;
  category: string;
  reflection?: string;
}

export type SermonType = 'video' | 'audio' | 'pdf';

export interface Sermon {
  id: string;
  title: string;
  speaker: string;
  date: string;
  type: SermonType;
  duration?: string;
  description: string;
  videoEmbedUrl?: string;
  audioUrl?: string;
  pdfNotes?: string; // Rich Markdown text representing sermon notes
  readTime?: string;
}

export interface ChurchEvent {
  id: string;
  title: string;
  date: string; // e.g., "July 12, 2026"
  dayOfWeek: string; // e.g., "Sunday"
  time: string; // e.g., "10:30 AM"
  location: string;
  description: string;
  category: 'worship' | 'fasting' | 'gospel' | 'youth' | 'prayer' | 'special';
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  category: 'Worship Services' | 'Baptism' | 'Youth Meetings' | 'Children\'s Ministry' | 'Gospel Meetings' | 'Special Events';
  date: string;
}

export interface PrayerRequest {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  category: string;
  request: string;
  date: string;
  status: 'received' | 'praying' | 'answered';
  intercessorsCount: number;
}

export interface AppNotification {
  id: string;
  title: string;
  content: string;
  timestamp: string; // e.g., "10 mins ago"
  read: boolean;
  category: 'urgent' | 'general' | 'prayer';
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  category: 'telugu' | 'hindi' | 'english';
  type: 'worship' | 'praise' | 'gospel';
  youtubeId: string; // YouTube Video ID for the iframe embed
  lyrics?: string; // Song lyrics (with line-breaks)
  description?: string;
  duration?: string;
}

export interface ChurchUser {
  uid: string;
  name: string;
  email: string;
  mobile: string;
  village: string;
  address: string;
  profileImage: string;
  loginMethod: 'google' | 'email';
  role: 'Member' | 'Pastor Admin';
  status: 'Pending' | 'Approved' | 'Rejected' | 'Disabled';
  createdAt: string;
}


