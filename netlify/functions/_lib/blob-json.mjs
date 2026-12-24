// Small helpers over Netlify Blobs. Reads are strongly consistent, and updates
// are compare-and-swap, so parallel requests can't slip past a counter.
import { getStore } from '@netlify/blobs';

export const store = (name) => getStore({ name, consistency: 'strong' });

export const readJSON = (name, key) => store(name).get(key, { type: 'json' });

export async function updateJSON(name, key, change, tries = 8) {
  const s = store(name);
  for (let i = 0; i < tries; i++) {
    const current = await s.getWithMetadata(key, { type: 'json' });
    const next = change(current?.data ?? null);
    if (next === undefined) return current?.data ?? null; // nothing to change
    const condition = current ? { onlyIfMatch: current.etag } : { onlyIfNew: true };
    const { modified } = await s.setJSON(key, next, condition);
    if (modified) return next;
    await new Promise((r) => setTimeout(r, 15 + Math.random() * 40 * (i + 1)));
  }
  throw new Error(`Too many simultaneous updates to ${key}`);
}

export async function listKeys(name, prefix) {
  const { blobs } = await store(name).list(prefix ? { prefix } : undefined);
  return blobs.map((b) => b.key);
}
