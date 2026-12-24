// Serves /project/…, /certificate/… and /blog/… with the right title, summary
// and image, so links look good on LinkedIn, WhatsApp and Google.
import { getPublicContent } from './_lib/content-store.mjs';
import { summaryOf } from '../../shared/content-rules.mjs';
import { findByPath } from '../../shared/item-path.mjs';
import { isSafeUrl } from './_lib/validate.mjs';
import { SECURITY_HEADERS } from './_lib/headers.mjs';

// No preferStatic here: on Netlify the /* rule counts as static and would win.
export const config = { path: ['/project/*', '/certificate/*', '/blog/*', '/writing'] };

const escapeHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const WRITING = { title: 'Writing', description: 'Articles and write-ups on penetration testing, certifications and the South African security community.' };

export function withMeta(html, item, url) {
  const title = escapeHtml(`${item.title} | Ryan Dube`);
  const text = escapeHtml((summaryOf(item)).slice(0, 200));
  const image = isSafeUrl(item.thumbnailUrl) && item.thumbnailUrl ? escapeHtml(new URL(item.thumbnailUrl, url).href) : '';
  const set = (page, pattern, value) => page.replace(pattern, (_, before, after) => before + value + after);
  let page = html.replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`);
  for (const [key, value] of [
    ['name="description"', text], ['property="og:title"', title], ['property="og:description"', text],
    ['property="og:url"', escapeHtml(url)], ['property="og:type"', 'article'],
    ...(image ? [['property="og:image"', image]] : []),
  ]) page = set(page, new RegExp(`(<meta ${key} content=")[^"]*(")`), value);
  return set(page, /(<link rel="canonical" href=")[^"]*(")/, escapeHtml(url));
}

export default async (request) => {
  const url = new URL(request.url);
  const res = await fetch(new URL('/index.html', url.origin));
  let html = await res.text();
  let status = 200;
  try {
    const { items = [] } = url.pathname === '/writing' ? {} : await getPublicContent();
    const item = url.pathname === '/writing' ? WRITING : findByPath(url.pathname, items);
    if (item) html = withMeta(html, item, url.origin + url.pathname);
    else status = 404;
  } catch { /* still serve the page; it retries loading the content itself */ }
  return new Response(html, {
    status,
    headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' },
  });
};
