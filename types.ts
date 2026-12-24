
import React from 'react';

export type ContentBlock = 
  | { type: 'text'; value: string }
  | { type: 'header'; value: string } // New: For Sub-headers (H2/H3)
  | { type: 'code'; value: string; language?: string } // New: For Code Snippets
  | { type: 'image'; value: string; caption?: string }
  | { type: 'list'; items: string[] } // New: For Bullet Lists
  | { type: 'quote'; value: string; caption?: string }
  | { type: 'note'; value: string }
  | { type: 'replay'; value: string; caption?: string }; // Terminal session, played back

export interface Project {
  id: string;
  number: string; // e.g. "01", "02"
  title: string;
  role: string; // e.g. "Web Developer"
  category: 'project' | 'certificate' | 'blog';
  description: string; // Short summary for cards
  thumbnailUrl: string; // Explicitly for the grid
  contentBlocks?: ContentBlock[]; // Mixed media content
  techStack: string[];
  link?: string;
  githubLink?: string;
  date?: string;
  keyFeatures?: string[];
  highlights?: { problem?: string; built?: string; result?: string };
  accent?: string; // name of an article colour, see ACCENTS in components/content.ts
  // Older articles have this; the time is now worked out from the text
  readTime?: string;
  // Drafts are only visible in the admin panel. Missing means published.
  status?: 'draft' | 'published';
}

export interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'success';
  content: string;
}

export interface HomeData {
  badge: string;
  titleLine1: string;
  dynamicTitles: string[];
  role: string;
  description: string;
  resumeUrl?: string;
  logoUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  emailAddress?: string;
  htbUrl?: string;
  thmUrl?: string;
}

export interface AboutData {
  title: string;
  bio: string;
  quote: string;
  stats: { label: string; value: string; sub: string }[];
  avatarUrl?: string;
  handle?: string;
  status?: string;
  availability?: string;
  currentFocus?: string;
}

export interface Skill {
  id: string;
  name: string;
  iconName: string;
  color: string;
  bg: string;
}

export interface EducationItem {
  id: string;
  year: string;
  title: string;
  institution: string;
  color: string;
  status?: string; // "Completed" | "Ongoing"
}

export interface ExperienceItem {
  id: string;
  year: string;
  role: string;
  company: string;
  description: string;
  tech: string[];
  logo?: string; // Initials or URL
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

// Proof-of-completion badges (e.g. HTB "Congratulations" screenshots).
// Deliberately has no "machine name" field — HTB's rules allow sharing that
// you completed an active machine, but not writeups/details about it.
export interface Achievement {
  id: string;
  imageUrl: string;
  label: string;
  platform: 'HTB' | 'THM' | 'CTF' | 'Other';
  date?: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  service?: string;
  message: string;
  date: string;
}

// Everything the admin panel edits
export interface SiteContent {
  home: HomeData;
  about: AboutData;
  skills: Skill[];
  education: EducationItem[];
  experience: ExperienceItem[];
  services: ServiceItem[];
  achievements: Achievement[];
  items: Project[];
}

export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'showcase', label: 'Projects' },
  { id: 'writing', label: 'Writing' },
  { id: 'achievements', label: 'Labs' },
  { id: 'contact', label: 'Contact' },
];
