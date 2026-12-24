import { endpoint, json, readBody } from './_lib/session.mjs';
import { listBackups, getBackup, saveContent, SECTIONS } from './_lib/content-store.mjs';
import { validateSections } from './_lib/validate.mjs';
import { logEvent } from './_lib/security-store.mjs';

const validId = (id) => typeof id === 'string' && /^\d+_[a-z-]+_[a-f0-9]+$/.test(id);

export default endpoint({ methods: ['GET', 'POST'] }, async ({ request, ip }) => {
  if (request.method === 'GET') {
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return json(200, { backups: await listBackups() });
    const found = validId(id) && (await getBackup(id));
    return found ? json(200, found) : json(404, { error: 'That backup no longer exists' });
  }

  // Restoring is a normal save, so the current content is backed up first.
  const { id, baseRevision } = await readBody(request);
  const found = validId(id) && (await getBackup(id));
  if (!found) return json(404, { error: 'That backup no longer exists' });
  const sections = Object.fromEntries(SECTIONS.filter((s) => found.content[s] !== undefined).map((s) => [s, found.content[s]]));
  const problem = validateSections(sections);
  if (problem) return json(400, { error: problem });

  const saved = await saveContent(sections, baseRevision, 'before-restore');
  await logEvent('restored', ip, new Date(found.at).toISOString());
  return json(200, saved);
});
