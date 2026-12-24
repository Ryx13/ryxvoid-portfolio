// Checks content before it is stored: known sections only, right shapes, and
// links that can't run script.
import { SECTIONS } from './content-store.mjs';

const OBJECTS = ['home', 'about'];
const URL_FIELDS = new Set([
  'resumeUrl', 'logoUrl', 'githubUrl', 'linkedinUrl', 'instagramUrl', 'htbUrl', 'thmUrl',
  'avatarUrl', 'thumbnailUrl', 'imageUrl', 'link', 'githubLink',
]);
const CATEGORIES = ['project', 'certificate', 'blog'];

export function isSafeUrl(value) {
  if (value === '' || value == null) return true;
  if (typeof value !== 'string') return false;
  if (/^\/(?![\/\\])/.test(value) || value === '#') return true; // path on this site
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function badLink(value, path = '') {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const found = badLink(value[i], `${path}[${i + 1}]`);
      if (found) return found;
    }
  } else if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      const isUrl = URL_FIELDS.has(key) || (value.type === 'image' && key === 'value');
      if (isUrl && !isSafeUrl(v)) return `${path}.${key}`;
      const found = badLink(v, `${path}.${key}`);
      if (found) return found;
    }
  }
  return null;
}

// Returns an error message, or null when the sections are fine to store.
export function validateSections(sections) {
  if (!sections || typeof sections !== 'object' || Array.isArray(sections)) return 'No content was sent';
  const names = Object.keys(sections);
  if (names.length === 0) return 'No content was sent';

  for (const name of names) {
    const value = sections[name];
    if (!SECTIONS.includes(name)) return `Unknown section "${name}"`;
    if (OBJECTS.includes(name)) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return `Section "${name}" has the wrong format`;
    } else {
      if (!Array.isArray(value)) return `Section "${name}" has the wrong format`;
      const ids = new Set();
      for (const entry of value) {
        if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string' || !entry.id) return `An entry in "${name}" has no id`;
        if (ids.has(entry.id)) return `Two entries in "${name}" share the same id`;
        ids.add(entry.id);
        if (name === 'items' && !CATEGORIES.includes(entry.category)) return 'An item has no valid category';
      }
    }
  }
  const link = badLink(sections);
  return link ? `This link must start with https:// or http:// (${link.slice(1)})` : null;
}
