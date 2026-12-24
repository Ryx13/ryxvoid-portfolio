import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { blobs, outside, sampleContent } from './fake-services.mjs';
import { hashPassword } from '../netlify/functions/_lib/password.mjs';
import { base32Encode, codeAt, currentCounter, hashBackupCode } from '../netlify/functions/_lib/totp.mjs';
import { networkOf } from '../netlify/functions/_lib/security-store.mjs';
import { isSafeUrl } from '../netlify/functions/_lib/validate.mjs';
import { SECURITY_HEADERS } from '../netlify/functions/_lib/headers.mjs';
import { withMeta } from '../netlify/functions/share-page.mjs';
import { firstSentences, isUnfinished, summaryOf } from '../shared/content-rules.mjs';
import { findByPath, itemPath } from '../shared/item-path.mjs';

const SITE = 'https://ryxvoid.xyz';
const PASSWORD = 'correct horse battery';
const SECRET = base32Encode(Buffer.from('12345678901234567890'));
const BACKUP = 'ABCD-EFGH-IJKL-MNOP';
const HASH = hashPassword(PASSWORD);

beforeEach(() => {
  blobs.clear();
  Object.assign(outside, { record: sampleContent(), readFails: false, writeFails: false, reads: 0, writes: 0, emails: [], emailFails: false });
  Object.assign(process.env, {
    ADMIN_USERNAME: 'ryan', ADMIN_PASSWORD_HASH: HASH, SESSION_SECRET: 's'.repeat(40), JSONBIN_BIN_ID: 'b', JSONBIN_ACCESS_KEY: 'k', IMGBB_API_KEY: 'i',
    ADMIN_TOTP_SECRET: SECRET, ADMIN_BACKUP_CODE_HASHES: hashBackupCode(BACKUP),
    EMAILJS_PUBLIC_KEY: 'p', EMAILJS_TEMPLATE_ID: 't', EMAILJS_SERVICE_ID: 's',
  });
});

async function call(name, { body, method = body === undefined ? 'GET' : 'POST', cookie, ip = '1.2.3.4', origin = SITE, query = '', headers = {} } = {}) {
  const handler = (await import(`../netlify/functions/${name}.mjs`)).default;
  const request = new Request(`${SITE}/api/x${query}`, {
    method,
    headers: { ...(origin && method !== 'GET' ? { origin } : {}), ...(cookie ? { cookie } : {}), 'user-agent': 'Mozilla/5.0 Firefox', ...headers },
    body: body === undefined ? undefined : body instanceof FormData || typeof body === 'string' ? body : JSON.stringify(body),
  });
  const res = await handler(request, { ip });
  return { status: res.status, headers: res.headers, data: await res.json() };
}
const code = (offset = 0) => codeAt(SECRET, currentCounter() + offset);
const login = (extra = {}, options = {}) => call('auth-login', { body: { username: 'ryan', password: PASSWORD, code: code(), ...extra }, ...options });
const cookies = (res) => res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
const revision = async (cookie) => (await call('admin-content', { cookie })).data.revision;

// ---- Login ----
test('one-time codes match the published RFC 6238 values', () => {
  assert.equal(codeAt(SECRET, Math.floor(59 / 30)), '287082');
  assert.equal(codeAt(SECRET, Math.floor(1111111109 / 30)), '081804');
  assert.equal(codeAt(SECRET, Math.floor(20000000000 / 30)), '353130');
});
test('a correct password alone is not enough', async () => {
  const res = await login({ code: undefined });
  assert.equal(res.status, 401);
  assert.equal(res.data.needCode, true);
  assert.equal(res.headers.getSetCookie().length, 0);
});
test('password and code log in, with locked-down cookies', async () => {
  const res = await login();
  assert.equal(res.status, 200);
  for (const c of res.headers.getSetCookie()) assert.match(c, /^__Host-.*Path=\/; HttpOnly; Secure; SameSite=Strict/);
  assert.equal((await call('admin-content', { cookie: cookies(res) })).status, 200);
});
test('a code cannot be used twice, even by parallel requests', async () => {
  const results = await Promise.all([1, 2, 3, 4].map((n) => login({}, { ip: `9.9.9.${n}` })));
  assert.equal(results.filter((r) => r.status === 200).length, 1);
});
test('a backup code works once', async () => {
  assert.equal((await login({ code: BACKUP.toLowerCase() })).status, 200);
  assert.equal((await login({ code: BACKUP })).status, 401);
});
test('a wrong code after the right password sends an alert', async () => {
  assert.equal((await login({ code: '000000' })).status, 401);
  assert.match(outside.emails[0].message, /correct admin password/);
});
test('login still works before two-step login is set up', async () => {
  delete process.env.ADMIN_TOTP_SECRET;
  assert.equal((await login({ code: undefined })).status, 200);
});
test('a wrong user name and a wrong password look the same', async () => {
  const a = await login({ username: 'admin' });
  const b = await login({ password: 'nope' });
  assert.deepEqual([a.status, a.data], [b.status, b.data]);
});
test('nobody can log in when no credentials are configured', async () => {
  process.env.ADMIN_USERNAME = ''; process.env.ADMIN_PASSWORD_HASH = '';
  assert.equal((await login({ username: '', password: '' })).status, 401);
});
test('a wrong setting is named, but only to someone with the right password', async () => {
  for (const [name, value] of [['SESSION_SECRET', 'short'], ['ADMIN_TOTP_SECRET', 'not base32 0189!']]) {
    const before = process.env[name];
    process.env[name] = value;
    const right = await login();
    assert.equal(right.status, 503);
    assert.match(right.data.error, new RegExp(name));
    assert.equal(right.headers.getSetCookie().length, 0);
    assert.equal((await login({ password: 'nope' })).data.error, 'Wrong user name or password');
    process.env[name] = before;
  }
});
test('30 parallel guesses from one address get 5 tries', async () => {
  const results = await Promise.all(Array.from({ length: 30 }, () => login({ password: 'guess' })));
  assert.ok(results.filter((r) => r.status === 401).length <= 5);
  assert.equal((await login()).status, 429);
});
test('guessing from many addresses is stopped, without locking out the owner', async () => {
  const owner = cookies(await login());
  let tries = 0;
  for (let i = 0; i < 60; i++) if ((await login({ password: 'guess' }, { ip: `10.0.${i}.1` })).status === 401) tries++;
  assert.ok(tries <= 40, `${tries} tries`);
  assert.equal((await login({ code: BACKUP }, { cookie: owner, ip: '55.5.5.5' })).status, 200);
});
test('IPv6 addresses are counted by network', () => {
  assert.equal(networkOf('2001:db8:1:2:aaaa::1'), networkOf('2001:db8:1:2:bbbb::9'));
  assert.notEqual(networkOf('2001:db8:1:2::1'), networkOf('2001:db8:1:3::1'));
  assert.equal(networkOf('::ffff:1.2.3.4'), '1.2.3.4');
});

// ---- Sessions ----
const PRIVATE = [['admin-content'], ['messages'], ['backups'], ['stats'], ['security-log'],
  ['data-save', {}], ['messages', { id: 'old1' }], ['backups', { id: 'x' }], ['security-revoke', {}], ['security-test-email', {}], ['upload-image', {}]];
test('every private endpoint refuses visitors and forged cookies', async () => {
  const good = cookies(await login());
  const [name, token] = good.split('; ')[0].split('=');
  const [payload, signature] = token.split('.');
  const changed = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(payload, 'base64url')), exp: 9e9 })).toString('base64url');
  const device = good.split('; ')[1].split('=')[1];
  for (const cookie of [undefined, `${name}=${changed}.${signature}`, `${name}=${payload}.`, `${name}=${payload}`, `${name}=${device}`, `admin_session=${token}`]) {
    for (const [endpoint, body] of PRIVATE) assert.equal((await call(endpoint, { body, cookie })).status, 401, `${endpoint} with ${cookie}`);
  }
});
test('changes sent from other websites are refused', async () => {
  const cookie = cookies(await login());
  for (const origin of ['https://evil.example', 'https://ryxvoid.xyz.evil.example', 'null', '']) {
    assert.equal((await call('data-save', { body: { sections: {} }, cookie, origin })).status, 403, origin);
  }
});
test('logging out kills the session even if the cookie was copied', async () => {
  const cookie = cookies(await login());
  await call('auth-logout', { body: {}, cookie });
  assert.equal((await call('admin-content', { cookie })).status, 401);
});
test('"log out everywhere" ends other sessions', async () => {
  const first = cookies(await login());
  const second = cookies(await login({ code: BACKUP }));
  await call('security-revoke', { body: {}, cookie: first });
  assert.equal((await call('admin-content', { cookie: second })).status, 401);
});

// ---- Content is never lost ----
test('a failed read never overwrites anything', async () => {
  const cookie = cookies(await login());
  const baseRevision = await revision(cookie);
  const before = structuredClone(outside.record);
  outside.readFails = true;
  assert.equal((await call('data-save', { body: { sections: { skills: [] }, baseRevision }, cookie })).status, 502);
  assert.equal((await call('contact-submit', { body: { name: 'A', email: 'a@b.co', message: 'Hi' } })).status, 200);
  assert.deepEqual(outside.record, before);
  assert.equal(outside.writes, 0);
});
test('saving one section keeps all the others, and the messages', async () => {
  const cookie = cookies(await login());
  const before = structuredClone(outside.record);
  const res = await call('data-save', { body: { sections: { skills: [] }, baseRevision: await revision(cookie) }, cookie });
  assert.equal(res.status, 200);
  assert.deepEqual(outside.record, { ...before, skills: [] });
  assert.equal(res.data.revision, await revision(cookie));
});
test('an old tab cannot overwrite newer work', async () => {
  const cookie = cookies(await login());
  const old = await revision(cookie);
  await call('data-save', { body: { sections: { skills: [] }, baseRevision: old }, cookie });
  assert.equal((await call('data-save', { body: { sections: { items: [] }, baseRevision: old }, cookie })).status, 409);
  assert.equal((await call('data-save', { body: { sections: { items: [] } }, cookie })).status, 409);
  assert.equal(outside.record.items.length, 3);
});
test('the previous version of the admin panel can no longer save', async () => {
  const cookie = cookies(await login());
  assert.equal((await call('data-save', { body: { items: [] }, cookie })).status, 400);
});
test('a deleted item comes back from the automatic backup', async () => {
  const cookie = cookies(await login());
  const before = structuredClone(outside.record);
  await call('data-save', { body: { sections: { items: [] }, baseRevision: await revision(cookie) }, cookie });
  const { backups } = (await call('backups', { cookie })).data;
  assert.equal(backups.length, 1);
  const one = (await call('backups', { cookie, query: `?id=${backups[0].id}` })).data;
  assert.equal(one.content.messages, undefined);
  assert.equal((await call('backups', { body: { id: backups[0].id, baseRevision: await revision(cookie) }, cookie })).status, 200);
  assert.deepEqual(outside.record, before);
});
test('only the newest 60 backups are kept', async () => {
  const cookie = cookies(await login());
  for (let i = 0; i < 63; i++) {
    await call('data-save', { body: { sections: { about: { ...outside.record.about, bio: String(i) } }, baseRevision: await revision(cookie) }, cookie });
  }
  assert.equal((await call('backups', { cookie })).data.backups.length, 60);
});

// ---- What visitors can see and send ----
test('visitors never see drafts or messages', async () => {
  outside.record.items[0].status = 'draft';
  const text = JSON.stringify((await call('data-get')).data);
  assert.ok(!text.includes('Sample Recon Framework') && !text.includes('old@example.com'));
});
test('visits reuse the cached copy, and survive JSONBin going down', async () => {
  for (let i = 0; i < 20; i++) await call('data-get');
  assert.equal(outside.reads, 1);
  outside.readFails = true;
  blobs.get('content-cache/public').data.at = 0;
  for (let i = 0; i < 5; i++) assert.equal((await call('data-get')).data.record.items.length, 3);
  assert.equal(outside.reads, 2);
});
test('unpublishing takes effect straight away', async () => {
  const cookie = cookies(await login());
  await call('data-get');
  const items = outside.record.items.map((i) => ({ ...i, status: 'draft' }));
  await call('data-save', { body: { sections: { items }, baseRevision: await revision(cookie) }, cookie });
  assert.equal((await call('data-get')).data.record.items.length, 0);
});
test('links that run script are refused', async () => {
  for (const bad of ['javascript:alert(1)', ' javascript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', '//evil.example', '/\\evil.example', 'vbscript:x']) assert.equal(isSafeUrl(bad), false, bad);
  for (const good of ['', '/cv.pdf', 'https://example.com/a?b=c', '#']) assert.equal(isSafeUrl(good), true, good);
  const cookie = cookies(await login());
  const items = [{ ...outside.record.items[0], githubLink: 'javascript:alert(1)' }];
  assert.equal((await call('data-save', { body: { sections: { items }, baseRevision: await revision(cookie) }, cookie })).status, 400);
});
test('the contact form checks, limits and stores messages apart from content', async () => {
  const send = (extra, ip) => call('contact-submit', { body: { name: 'A', email: 'a@b.co', message: 'Hi', ...extra }, ip });
  assert.equal((await send({ email: 'nope' })).status, 400);
  assert.equal((await send({ message: 'x'.repeat(5001) })).status, 400);
  assert.equal((await send({ website: 'spam' })).status, 200);
  assert.equal(outside.emails.length, 0);
  const results = await Promise.all(Array.from({ length: 15 }, () => send({ name: 'A\r\nBcc: x' }, '7.7.7.7')));
  assert.equal(results.filter((r) => r.status === 200).length, 5);
  assert.ok(!/[\r\n]/.test(outside.emails[0].name));
  assert.equal(outside.writes, 0);
});
test('a message is kept when the email fails, and can be deleted', async () => {
  outside.emailFails = true;
  await call('contact-submit', { body: { name: 'New Sender', email: 'a@b.co', message: 'Hi' } });
  const cookie = cookies(await login());
  const { messages } = (await call('messages', { cookie })).data;
  assert.deepEqual(messages.map((m) => m.name), ['New Sender', 'Older Sender']);
  for (const m of messages) await call('messages', { body: { id: m.id }, cookie });
  assert.equal((await call('messages', { cookie })).data.messages.length, 0);
  assert.equal(outside.record.items.length, 3);
  assert.equal((await call('security-log', { cookie })).data.checks.lastEmail.ok, false);
});
test('uploads must really be images', async () => {
  const cookie = cookies(await login());
  const send = (bytes, type) => { const f = new FormData(); f.append('image', new Blob([bytes], { type }), 'a.png'); return call('upload-image', { body: f, cookie }); };
  assert.equal((await send('<svg onload=alert(1)>', 'image/png')).status, 415);
  assert.equal((await send(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2]), 'image/png')).status, 200);
});
test('visitor counts hold no addresses and skip bots and the owner', async () => {
  const visit = (o) => call('visit', { body: { page: 'home', referrer: 'https://www.linkedin.com/feed' }, ...o });
  const cookie = cookies(await login());
  await Promise.all([visit({ ip: '8.8.8.8' }), visit({ ip: '8.8.8.8' }), visit({ ip: '8.8.4.4' })]);
  await visit({ headers: { 'user-agent': 'Googlebot' } });
  await visit({ cookie });
  await visit({ body: { page: '<script>' } });
  const { days, sources, pages } = (await call('stats', { cookie })).data;
  assert.deepEqual([days.at(-1).views, days.at(-1).visitors], [3, 2]);
  assert.deepEqual([sources, pages], [[{ key: 'linkedin.com', count: 2 }], [{ key: 'home', count: 3 }]]);
  const [, stored] = [...blobs].find(([k]) => k.startsWith('stats/'));
  assert.ok(!JSON.stringify(stored).includes('8.8.'));
});

// ---- Pages ----
test('share pages escape content', () => {
  const html = withMeta(fs.readFileSync('index.html', 'utf8'), { title: '"><script>alert(1)</script> $& $1', description: "' onload=x", thumbnailUrl: 'https://x.co/a.png' }, `${SITE}/blog/a`);
  assert.ok(!html.includes('<script>alert(1)'));
  assert.match(html, /og:title" content="&quot;&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt; \$&amp; \$1 \| Ryan Dube"/);
  assert.match(html, /og:image" content="https:\/\/x\.co\/a\.png"/);
});
test('placeholder text never reaches cards, previews or the sitemap', async () => {
  const text = { type: 'text', value: 'A **real** opening line. And a second one.' };
  assert.equal(summaryOf({ description: 'A compelling summary for your new article, inviting readers to delve deeper into the insights within.', contentBlocks: [text] }), 'A real opening line. And a second one.');
  assert.equal(summaryOf({ description: 'Written by me', contentBlocks: [text] }), 'Written by me');
  assert.ok(isUnfinished({ title: 'New blog' }) && isUnfinished({ title: ' ' }) && !isUnfinished({ title: 'New blog platform' }));
  assert.ok(firstSentences('One sentence that is long enough to keep on its own here. ' + 'word '.repeat(80)).endsWith('here.'));
  outside.record.items.push({ id: '5', category: 'blog', title: 'New blog' });
  const xml = await (await (await import('../netlify/functions/sitemap.mjs')).default(new Request(`${SITE}/sitemap.xml`))).text();
  assert.ok(xml.includes('/writing') && !xml.includes('new-blog'));
});
test('links to items keep working after a title change', () => {
  const items = sampleContent().items;
  for (const item of items) {
    const path = itemPath(item);
    item.title = 'Something new';
    assert.equal(findByPath(path, items), item);
  }
  assert.equal(findByPath('/blog/nothing', items), null);
});
test('security headers match in both places and allow no inline script', () => {
  const toml = fs.readFileSync('netlify.toml', 'utf8');
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) assert.ok(toml.includes(`${name} = "${value}"`), name);
  assert.ok(!/script-src[^;]*unsafe/.test(SECURITY_HEADERS['Content-Security-Policy']));
});
test('every /api route in netlify.toml points at a real function', () => {
  for (const [, name] of fs.readFileSync('netlify.toml', 'utf8').matchAll(/functions\/([\w-]+)"\n  status/g)) assert.ok(fs.existsSync(`netlify/functions/${name}.mjs`), name);
});
