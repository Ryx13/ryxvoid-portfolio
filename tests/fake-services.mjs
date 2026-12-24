// Stand-ins for Netlify Blobs, JSONBin, EmailJS and ImgBB. Tests and the local
// preview use these, so they can never touch the real site.
import { registerHooks } from 'node:module';

export const blobs = new Map();
export const outside = { record: null, readFails: false, writeFails: false, reads: 0, writes: 0, emails: [], emailFails: false };
let version = 0;
const pause = () => new Promise((r) => setTimeout(r, Math.random() * 4)); // lets parallel requests interleave
const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

globalThis.__fakeStore = ({ name }) => {
  const id = (key) => `${name}/${key}`;
  return {
    async get(key) { await pause(); return copy(blobs.get(id(key))?.data) ?? null; },
    async getWithMetadata(key) { await pause(); const b = blobs.get(id(key)); return b ? { data: copy(b.data), etag: b.etag, metadata: {} } : null; },
    async setJSON(key, data, { onlyIfNew, onlyIfMatch } = {}) {
      await pause();
      const now = blobs.get(id(key));
      if ((onlyIfNew && now) || (onlyIfMatch && now?.etag !== onlyIfMatch)) return { modified: false };
      blobs.set(id(key), { data: copy(data), etag: String(++version) });
      return { modified: true };
    },
    async delete(key) { await pause(); blobs.delete(id(key)); },
    async list({ prefix = '' } = {}) {
      await pause();
      return { blobs: [...blobs.keys()].filter((k) => k.startsWith(id(prefix))).map((k) => ({ key: k.slice(name.length + 1) })) };
    },
  };
};

registerHooks({
  resolve: (specifier, context, next) =>
    specifier === '@netlify/blobs'
      ? { url: 'data:text/javascript,export const getStore = (o) => globalThis.__fakeStore(o);', shortCircuit: true }
      : next(specifier, context),
});

const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  const url = String(input?.url || input);
  if (url.startsWith('https://api.jsonbin.io/')) {
    if (init.method === 'PUT') {
      if (outside.writeFails) return new Response('no', { status: 500 });
      outside.writes++;
      outside.record = JSON.parse(init.body);
      return Response.json({});
    }
    outside.reads++;
    return outside.readFails ? new Response('no', { status: 500 }) : Response.json({ record: copy(outside.record) });
  }
  if (url.startsWith('https://api.emailjs.com/')) {
    if (outside.emailFails) return new Response('API access from non-browser environments is currently disabled.', { status: 403 });
    outside.emails.push(JSON.parse(init.body).template_params);
    return new Response('OK');
  }
  if (url.startsWith('https://api.imgbb.com/')) return Response.json({ data: { url: 'https://i.ibb.co/test/upload.png' } });
  return realFetch(input, init);
};

export const sampleContent = () => ({
  home: { badge: 'Open to Opportunities', titleLine1: 'Ryan Dube', dynamicTitles: ['Penetration Tester', 'Offensive Security', 'Red Team Operator'], role: 'BSc Computer Science', description: 'Offensive security student.', resumeUrl: '/Eugene_Ryan_Dube_CV.pdf', logoUrl: '/logo.png', githubUrl: 'https://github.com/Ryx13', linkedinUrl: 'https://linkedin.com/in/ryxvoid', instagramUrl: '', emailAddress: 'someone@example.com', htbUrl: '', thmUrl: '' },
  about: { title: 'Ryan Dube', bio: 'A sample biography for testing.', quote: 'Understand the system.', stats: [{ label: 'Certifications', value: '3', sub: 'eJPT, ICCA, CC' }], avatarUrl: '/logo.png', handle: '@ryxvoid', status: 'Online' },
  skills: [{ id: 's1', name: 'Python', iconName: 'Code', color: 'text-yellow-400', bg: 'bg-yellow-400/10' }],
  education: [{ id: 'e1', year: '2023 - 2027', title: 'BSc Computer Science', institution: 'Wits', color: 'purple', status: 'Ongoing' }],
  experience: [{ id: 'ex1', year: '2026', role: 'Intern', company: 'Example Security', description: 'Sample role.', tech: ['Nmap'], logo: 'ES' }],
  services: [{ id: 'srv1', title: 'Penetration Testing', description: 'Sample service.', iconName: 'Shield' }],
  achievements: [{ id: '17', imageUrl: '/logo.png', label: 'Machine Completed', platform: 'HTB', date: '2026-07-22' }],
  items: [
    { id: '1783561313091', number: '01', title: 'Sample Recon Framework', role: 'Solo developer', category: 'project', description: 'Short summary here...', thumbnailUrl: '/logo.png', techStack: ['Python', 'Nmap'], keyFeatures: ['Parallel scans'], contentBlocks: [{ type: 'header', value: 'What it does' }, { type: 'text', value: 'Runs **recon** tools.' }], date: 'Jul 9, 2026', githubLink: 'https://github.com/Ryx13' },
    { id: 'c1', number: '01', title: 'Sample Certificate', role: 'INE Security', category: 'certificate', description: 'A practical exam.', thumbnailUrl: '/logo.png', techStack: ['Networks'], contentBlocks: [{ type: 'text', value: 'What the exam covered.' }], date: 'Jan 2026' },
    { id: '1785597850224', number: '01', title: 'A Conference Day: Notes & "Quotes"', role: 'Ryan', category: 'blog', description: 'Notes from a day of talks.', thumbnailUrl: '/logo.png', techStack: ['Community'], contentBlocks: [{ type: 'text', value: 'It was a good day.' }, { type: 'list', items: ['One', 'Two'] }], date: 'Aug 1, 2026', readTime: '4 min read' },
  ],
  messages: [{ id: 'old1', name: 'Older Sender', email: 'old@example.com', message: 'Sent before the upgrade', date: '7/1/2026' }],
});
