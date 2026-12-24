import { endpoint, json, readBody } from './_lib/session.mjs';
import { saveContent } from './_lib/content-store.mjs';
import { validateSections } from './_lib/validate.mjs';
import { logEvent } from './_lib/security-store.mjs';

export default endpoint({ methods: ['POST'] }, async ({ request, ip }) => {
  const { sections, baseRevision } = await readBody(request, 2 * 1024 * 1024);
  const problem = validateSections(sections);
  if (problem) return json(400, { error: problem });

  const names = Object.keys(sections);
  const saved = await saveContent(sections, baseRevision, `save-${names.join('-')}`);
  await logEvent('saved', ip, names.join(', '));
  return json(200, { ok: true, revision: saved.revision });
});
