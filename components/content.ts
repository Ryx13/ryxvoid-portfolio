import { ContentBlock, Project } from '../types';
import { firstSentences, isUnfinished } from '../shared/content-rules.mjs';

// Each article has its own colour, used on its card and all through its page.
export const ACCENTS = {
  Violet: '#a98bff', Amber: '#ffb84d', Mint: '#5fe3a1', Sky: '#6cc7ff', Coral: '#ff8f70', Pink: '#ff8ad1',
};
const COLOURS = Object.values(ACCENTS);

// Certificates show the month and year only: "Aug 1, 2025" becomes "Aug 2025".
export const dateOf = (item: Project) =>
  item.category === 'certificate' ? (item.date || '').replace(/^([A-Za-z]+) \d{1,2}, (\d{4})$/, '$1 $2') : item.date;

const time = (item: Project) => new Date(item.date || '').getTime() || 0;

export const publishedArticles = (items: Project[]) =>
  items.filter((i) => i.category === 'blog' && !isUnfinished(i)).sort((a, b) => time(b) - time(a));

// Chosen in the admin panel, or given out in the order articles were written.
export function accentOf(item: Project, items: Project[]): string {
  const chosen = ACCENTS[item.accent as keyof typeof ACCENTS];
  if (chosen) return chosen;
  const oldestFirst = publishedArticles(items).reverse();
  return COLOURS[Math.max(0, oldestFirst.findIndex((i) => i.id === item.id)) % COLOURS.length];
}

const wordsIn = (block: ContentBlock) => (block.type === 'list' ? block.items.join(' ') : block.type === 'image' ? '' : block.value).split(/\s+/).filter(Boolean).length;
export const readingMinutes = (item: Project) =>
  Math.max(1, Math.round((item.contentBlocks || []).reduce((n, b) => n + wordsIn(b), 0) / 220));

// Posts were signed "Ryan", "Ry" and "Guest Author": use the full name for those.
export const authorOf = (item: Project, owner: string) => {
  const name = (item.role || '').trim();
  return !name || /^guest author$/i.test(name) || owner.toLowerCase().startsWith(name.toLowerCase()) ? owner : name;
};

// The three lines at the top of a project: written in the admin panel, or taken
// from the matching part of the text.
export function highlightsOf(item: Project) {
  const blocks = item.contentBlocks || [];
  const under = (heading: RegExp) => {
    const at = blocks.findIndex((b) => b.type === 'header' && heading.test(b.value));
    const text = at >= 0 ? blocks.slice(at + 1).find((b) => b.type === 'text') : undefined;
    return text && text.type === 'text' ? firstSentences(text.value.split(/\n\s*\n/)[0], 210) : '';
  };
  const h = item.highlights || {};
  return [
    { label: 'The problem', text: h.problem || under(/problem|challenge|why/i) },
    { label: 'What I built', text: h.built || under(/^what is|overview|solution|methodology|architecture/i) },
    { label: 'The result', text: h.result || under(/result|outcome|testing/i) },
  ].filter((x) => x.text);
}

export const topicsOf = (articles: Project[]) => {
  const count = new Map<string, number>();
  articles.forEach((a) => new Set(a.techStack || []).forEach((t) => count.set(t, (count.get(t) || 0) + 1)));
  return [...count].sort((a, b) => b[1] - a[1]).map(([topic]) => topic);
};
