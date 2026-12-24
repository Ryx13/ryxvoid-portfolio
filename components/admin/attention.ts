import { Project, SiteContent } from '../../types';

const PLACEHOLDER = /short summary here|a compelling summary for your new article|this is the first paragraph of your new blog|^new (blog|project|certificate)$|^guest author$|^lead developer$/i;
const KIND = { project: 'projects', certificate: 'certificates', blog: 'blog' } as const;

export const sectionOf = (item: Project) => KIND[item.category];
export const isDraft = (item: Project) => item.status === 'draft';

// Problems a visitor would notice, in plain words.
export function problemsIn(item: Project): string[] {
  const problems: string[] = [];
  const text = [item.title, item.role, item.description, ...(item.contentBlocks || []).map((b) => ('value' in b ? b.value : ''))];
  if (!item.title.trim()) problems.push('No title');
  if (text.some((t) => PLACEHOLDER.test((t || '').trim()))) problems.push('Still has placeholder text');
  if (!item.description?.trim()) problems.push('No summary');
  if (!item.thumbnailUrl) problems.push('No cover image');
  if ((item.contentBlocks || []).some((b) => b.type === 'image' && !b.value)) problems.push('Has an empty image block');
  return problems;
}

export const needingAttention = (content: SiteContent) =>
  content.items.filter((i) => !isDraft(i)).map((item) => ({ item, problems: problemsIn(item) })).filter((x) => x.problems.length);
