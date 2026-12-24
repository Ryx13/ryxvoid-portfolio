import { getPublicContent } from './_lib/content-store.mjs';
import { isUnfinished } from '../../shared/content-rules.mjs';
import { itemPath } from '../../shared/item-path.mjs';

export const config = { path: '/sitemap.xml' };

export default async (request) => {
  const { origin } = new URL(request.url);
  const { items = [] } = await getPublicContent().catch(() => ({}));
  const urls = ['/', '/writing', ...items.filter((i) => !isUnfinished(i)).map(itemPath)];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${origin}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' } },
  );
};
