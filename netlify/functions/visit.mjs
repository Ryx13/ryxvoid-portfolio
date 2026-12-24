// Counts page views without cookies. Visitors are told apart by a hash that
// changes every day and can't be turned back into an address.
import crypto from 'node:crypto';
import { endpoint, json, readBody, requireAuth } from './_lib/session.mjs';
import { updateJSON } from './_lib/blob-json.mjs';
import { networkOf } from './_lib/security-store.mjs';

const PAGE = /^(home|cv|writing|(project|certificate|blog):[\w-]{1,40})$/;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget|python/i;
const add = (counts, key, limit) => {
  if (counts[key] || Object.keys(counts).length < limit) counts[key] = (counts[key] || 0) + 1;
};

export default endpoint({ methods: ['POST'], auth: false }, async ({ request, ip }) => {
  const { page, referrer } = await readBody(request, 2048);
  const agent = request.headers.get('user-agent') || '';
  if (typeof page !== 'string' || !PAGE.test(page) || BOT.test(agent) || (await requireAuth(request))) {
    return json(200, { ok: true });
  }

  let source = 'Direct';
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '');
    if (host && host !== new URL(request.url).hostname.replace(/^www\./, '')) source = host.slice(0, 80);
  } catch { /* no referrer */ }

  const day = new Date().toISOString().slice(0, 10);
  const visitor = crypto.createHmac('sha256', process.env.SESSION_SECRET || day)
    .update(`${day}|${networkOf(ip)}|${agent}`).digest('base64url').slice(0, 12);

  await updateJSON('stats', day, (d) => {
    const s = d || { views: 0, visitors: {}, pages: {}, sources: {} };
    const seen = s.visitors[visitor] || 0;
    if (seen >= 60 || (!seen && Object.keys(s.visitors).length >= 5000)) return undefined;
    s.views += 1;
    s.visitors[visitor] = seen + 1;
    add(s.pages, page, 300);
    if (!seen) add(s.sources, source, 200);
    return s;
  }, 4).catch(() => {});
  return json(200, { ok: true });
});
