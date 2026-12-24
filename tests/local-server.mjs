// Runs the built site with every feature working, on fake storage.
// Usage: npm run build && npm run local     Log in with: demo / demo-password
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { outside, sampleContent } from './fake-services.mjs';
import { hashPassword } from '../netlify/functions/_lib/password.mjs';
import { SECURITY_HEADERS } from '../netlify/functions/_lib/headers.mjs';

const PORT = Number(process.env.PORT || 4321);
outside.record = sampleContent();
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
  const name = routes.get(url.pathname) || (/^\/(project|certificate|blog)\//.test(url.pathname) ? 'share-page' : url.pathname === '/sitemap.xml' ? 'sitemap' : null);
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
