// Rules shared by the site, the admin panel and the share pages.
const PLACEHOLDER = /short summary here|a compelling summary for your new article|this is the first paragraph of your new blog|^new (blog|project|certificate)$|^guest author$|^lead developer$/i;

export const isPlaceholder = (text) => PLACEHOLDER.test(String(text || '').trim());

// Never finished: still has the title it was created with.
export const isUnfinished = (item) => !String(item.title || '').trim() || isPlaceholder(item.title);

const plain = (text) => String(text || '').replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();

export function firstSentences(text, max = 170) {
  const clean = plain(text);
  if (clean.length <= max) return clean;
  const end = clean.slice(0, max).search(/[.!?](?=\s[^.!?]*$)/);
  if (end > 40) return clean.slice(0, end + 1);
  return `${clean.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '')}…`;
}

// The summary as written, or the opening of the text if there is none yet.
export function summaryOf(item) {
  if (item.description && !isPlaceholder(item.description)) return item.description;
  const opening = (item.contentBlocks || []).find((b) => b.type === 'text' && b.value && !isPlaceholder(b.value));
  return opening ? firstSentences(opening.value) : '';
}
