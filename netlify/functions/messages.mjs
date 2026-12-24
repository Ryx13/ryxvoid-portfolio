import { endpoint, json, readBody } from './_lib/session.mjs';
import { store, listKeys, readJSON } from './_lib/blob-json.mjs';
import { readRecord, removeLegacyMessage } from './_lib/content-store.mjs';

export default endpoint({ methods: ['GET', 'POST'] }, async ({ request }) => {
  if (request.method === 'GET') {
    const keys = (await listKeys('messages')).sort().reverse().slice(0, 200);
    const [current, legacy] = await Promise.all([
      Promise.all(keys.map((k) => readJSON('messages', k))),
      readRecord().then((r) => r.messages || []).catch(() => null), // sent before messages moved out of JSONBin
    ]);
    return json(200, { messages: [...current.filter(Boolean), ...(legacy || [])], incomplete: legacy === null });
  }

  const { id } = await readBody(request);
  if (typeof id !== 'string' || !id) return json(400, { error: 'Invalid request' });
  if (await readJSON('messages', id)) await store('messages').delete(id);
  else await removeLegacyMessage(id);
  return json(200, { ok: true });
});
