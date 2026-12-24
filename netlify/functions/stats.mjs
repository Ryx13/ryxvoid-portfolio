import { endpoint, json } from './_lib/session.mjs';
import { readJSON } from './_lib/blob-json.mjs';

export default endpoint({ methods: ['GET'] }, async () => {
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10));
  const data = await Promise.all(days.map((d) => readJSON('stats', d)));
  const total = (field) => {
    const sum = {};
    for (const d of data) for (const [k, n] of Object.entries(d?.[field] || {})) sum[k] = (sum[k] || 0) + n;
    return Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([key, count]) => ({ key, count }));
  };
  return json(200, {
    days: days.map((date, i) => ({ date, views: data[i]?.views || 0, visitors: Object.keys(data[i]?.visitors || {}).length })),
    pages: total('pages'),
    sources: total('sources'),
  });
});
