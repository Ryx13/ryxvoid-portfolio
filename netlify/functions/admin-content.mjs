// Everything the editor needs, including drafts. Always read fresh.
import { endpoint, json } from './_lib/session.mjs';
import { readRecord, contentOf, revisionOf } from './_lib/content-store.mjs';

export default endpoint({ methods: ['GET'] }, async () => {
  const record = await readRecord();
  return json(200, { content: contentOf(record), revision: revisionOf(record) });
});
