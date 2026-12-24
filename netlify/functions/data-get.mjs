import { endpoint, json } from './_lib/session.mjs';
import { getPublicContent } from './_lib/content-store.mjs';

export default endpoint({ methods: ['GET'], auth: false }, async () => {
  const record = await getPublicContent().catch(() => null); // no details for visitors
  return record ? json(200, { record }) : json(502, { error: 'Content is temporarily unavailable' });
});
