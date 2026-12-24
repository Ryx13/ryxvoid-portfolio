// Runs the built site with every feature working, on fake storage.
// Usage: npm run build && npm run local     Log in with: demo / demo-password
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { outside, sampleContent } from './fake-services.mjs';
import { hashPassword } from '../netlify/functions/_lib/password.mjs';
import { SECURITY_HEADERS } from '../netlify/functions/_lib/headers.mjs';

// The test content plus enough articles and projects to judge the design by.
function demoContent() {
  const content = sampleContent();
  const long = 'The first hour on a new machine decides how the rest of the day goes. It is tempting to run every tool at once, but the output only helps if you know which question you were asking. Slowing down here has saved me more time than any script I have written.';
  const text = (value) => ({ type: 'text', value });
  const post = (id, title, date, cover, topics, blocks) => ({ id, number: '02', title, role: 'Ryan', category: 'blog', description: 'A sample article, here to show how the design looks with real amounts of text in it.', thumbnailUrl: cover, techStack: topics, contentBlocks: blocks, date });
  content.items.push(
    post('901', 'What Sixteen Weeks of Breaking Web Apps Taught Me About Building Them', 'Dec 1, 2026', '/share.png', ['Web Security', 'Community'], [
      text(`${long}\n\nHere is the approach I use now, with \`nmap\` first and [the OWASP Top 10](https://owasp.org/www-project-top-ten/) close by.`),
      { type: 'header', value: 'Start with a map' }, text(`${long}\n${long}`), { type: 'list', items: ['**Enumerate** everything that answers', '**Document** as you go', '**Exploit** only what you understand'] },
      { type: 'quote', value: 'The machines that give you the most trouble are the ones you listen to more carefully.' },
      { type: 'header', value: 'A small script' }, { type: 'code', language: 'Python', value: 'for port in open_ports:\n    print(port, services[port])' }, { type: 'note', value: 'Only test systems you have permission to test.' },
      { type: 'header', value: 'What I would do differently' }, text(long), { type: 'image', value: '/share.png', caption: 'A sample caption' }, text(long),
    ]),
    post('902', 'Passing the eJPT', 'Feb 3, 2026', '/logo.png', ['Certifications'], [text(long)]),
    post('903', 'Notes From a Security Summit', 'Jun 13, 2026', '/share.png', ['Community', 'AI'], [text(long), text(long)]),
    { id: '904', number: '02', title: 'Secure Shop', role: 'Group project', category: 'project', description: 'A sample Android shop built around the OWASP Top 10.', thumbnailUrl: '/share.png', techStack: ['Java', 'MySQL'], keyFeatures: ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'], contentBlocks: [{ type: 'header', value: 'The Problem' }, text('Most student shops add security at the end. This one starts with it.'), { type: 'header', value: 'Methodology' }, text('Every query is parameterised, and sessions end on the server.'), { type: 'header', value: 'Result' }, text('A working app built against a specific threat model.')], date: 'May 1, 2025' },
    { id: '905', number: '03', title: 'File Organizer', role: 'Solo', category: 'project', description: 'Sorts files into folders and never overwrites one.', thumbnailUrl: '/logo.png', techStack: ['Python'], contentBlocks: [text(long)], date: 'Dec 26, 2025' },
  );
  content.items[0].githubLink = 'https://github.com/Ryx13/rvr';
  content.items[1].title = 'eJPT — Junior Penetration Tester';
  content.experience.push({ id: 'ex2', year: 'Apr 2024 – Dec 2025', role: 'Trainee', company: 'Sample Institute', description: long, tech: ['Python', 'Networks'], logo: 'SI' });
  content.achievements.push({ id: '18', imageUrl: '/share.png', label: 'Room Completed', platform: 'THM', date: '2026-05-02' }, { id: '19', imageUrl: '/share.png', label: 'Top 10 finish', platform: 'CTF', date: '2026-08-20' });
  return content;
}

const PORT = Number(process.env.PORT || 4321);
outside.record = demoContent();
Object.assign(process.env, {
  ADMIN_USERNAME: 'demo', ADMIN_PASSWORD_HASH: hashPassword('demo-password'), SESSION_SECRET: 'local-only-'.repeat(4),
  JSONBIN_BIN_ID: 'x', JSONBIN_ACCESS_KEY: 'x', IMGBB_API_KEY: 'x', EMAILJS_PUBLIC_KEY: 'x', EMAILJS_TEMPLATE_ID: 'x', EMAILJS_SERVICE_ID: 'x',
});
const routes = new Map([...fs.readFileSync('netlify.toml', 'utf8').matchAll(/from = "(\/api[^"]*)"\n  to = "\/\.netlify\/functions\/([\w-]+)"/g)].map((m) => [m[1], m[2]]));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
const headers = { ...SECURITY_HEADERS, 'Content-Security-Policy': SECURITY_HEADERS['Content-Security-Policy'].replace('; upgrade-insecure-requests', '') };
delete headers['Strict-Transport-Security'];

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname === '/__test' && process.env.TESTING) { Object.assign(outside, Object.fromEntries([...url.searchParams].map(([k, v]) => [k, v === 'true']))); return res.end('ok'); }
  const name = routes.get(url.pathname) || (/^\/((project|certificate|blog)\/|writing$)/.test(url.pathname) ? 'share-page' : url.pathname === '/sitemap.xml' ? 'sitemap' : null);
  if (name) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
    const reply = await (await import(`../netlify/functions/${name}.mjs`)).default(request, { ip: '127.0.0.1' });
    res.statusCode = reply.status;
    reply.headers.forEach((v, k) => k !== 'set-cookie' && res.setHeader(k, v));
    if (name === 'share-page') Object.entries(headers).forEach(([k, v]) => res.setHeader(k, v));
    if (name === 'share-page') res.removeHeader('Strict-Transport-Security');
    res.setHeader('Set-Cookie', reply.headers.getSetCookie());
    return res.end(Buffer.from(await reply.arrayBuffer()));
  }
  const wanted = path.join('dist', path.normalize(decodeURIComponent(url.pathname)));
  const file = fs.existsSync(wanted) && fs.statSync(wanted).isFile() ? wanted : 'dist/index.html';
  Object.entries({ ...headers, 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }).forEach(([k, v]) => res.setHeader(k, v));
  fs.createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`Local copy on http://localhost:${PORT} (fake data, nothing is saved)`));
