import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle, Download, History, Mail, PenLine, RefreshCw, Trash2, Upload } from 'lucide-react';
import { Message, Project, SiteContent } from '../../types';
import { ApiError, api, download, timeAgo } from './api';
import { needingAttention, isDraft, sectionOf } from './attention';
import { Button, Empty, IconButton, PageTitle } from './ui';
import { Day, VisitorChart } from './VisitorChart';

// Loads data for a view and keeps the error to show.
export function useLoad<T>(path: string, onSignedOut: () => void) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setError('');
    try {
      setData(await api<T>(path));
    } catch (err) {
      if ((err as ApiError).status === 401) onSignedOut();
      setError((err as Error).message);
    }
  }, [path, onSignedOut]);
  useEffect(() => { load(); }, [load]);
  return { data, error, load };
}

const Loading: React.FC<{ error: string; retry: () => void }> = ({ error, retry }) => (
  <div className="py-10 text-sm text-ink-muted" role="status">
    {error ? <div className="space-y-4"><p className="text-bad">{error}</p><Button onClick={retry}>Try again</Button></div> : 'Loading'}
  </div>
);

export interface SecurityData {
  log: { event: string; ip: string; detail: string; at: string }[];
  expiresAt: number;
  checks: { twoFactor: boolean; backupCodesLeft: number; strongSecret: boolean; emailConfigured: boolean; lastEmail: { ok: boolean; error?: string; at: number } | null };
}
export interface StatsData { days: Day[]; pages: { key: string; count: number }[]; sources: { key: string; count: number }[] }

const EVENTS: Record<string, { text: string; tone: 'ok' | 'bad' | 'plain' }> = {
  login: { text: 'Logged in', tone: 'ok' },
  'login-failed': { text: 'Wrong user name or password', tone: 'bad' },
  'code-failed': { text: 'Right password, wrong security code', tone: 'bad' },
  logout: { text: 'Logged out', tone: 'plain' },
  revoked: { text: 'Every session ended', tone: 'plain' },
  saved: { text: 'Content saved', tone: 'plain' },
  restored: { text: 'Backup restored', tone: 'plain' },
};

export const EventLog: React.FC<{ log: SecurityData['log'] }> = ({ log }) => {
  if (!log.length) return <Empty>No activity recorded yet.</Empty>;
  return (
    <ul className="divide-y divide-ink-line">
      {log.map((e, i) => {
        const { text, tone } = EVENTS[e.event] || { text: e.event, tone: 'plain' };
        return (
          <li key={i} className="flex items-baseline gap-3 py-2.5 text-sm">
            <span className={`w-2 h-2 shrink-0 rounded-full ${tone === 'ok' ? 'bg-ok' : tone === 'bad' ? 'bg-bad' : 'bg-ink-muted/50'}`} />
            <span className="flex-1 min-w-0">
              <span className={tone === 'bad' ? 'text-bad' : ''}>{text}</span>
              {e.detail && <span className="text-ink-muted"> ({e.event === 'restored' ? `from ${new Date(e.detail).toLocaleString()}` : e.detail})</span>}
            </span>
            <span className="hidden sm:block font-mono text-xs text-ink-muted">{e.ip}</span>
            <time dateTime={e.at} title={new Date(e.at).toLocaleString()} className="shrink-0 text-xs text-ink-muted w-24 text-right">{timeAgo(e.at)}</time>
          </li>
        );
      })}
    </ul>
  );
};

export function securityChecks({ checks }: SecurityData) {
  const mail = checks.lastEmail;
  return [
    { ok: checks.twoFactor, good: 'Two-step login is on', bad: 'Two-step login is off, so your password alone opens this panel', fix: 'On your computer, run “npm run setup-2fa” in the project folder and follow the steps.' },
    ...(checks.twoFactor ? [{ ok: checks.backupCodesLeft > 2, good: `${checks.backupCodesLeft} backup codes left`, bad: `Only ${checks.backupCodesLeft} backup codes left`, fix: 'Run “npm run setup-2fa” again to get a new set.' }] : []),
    { ok: checks.strongSecret, good: 'Session secret is strong', bad: 'Session secret is short', fix: 'Set SESSION_SECRET in Netlify to the result of “openssl rand -hex 32”.' },
    {
      ok: checks.emailConfigured && mail?.ok === true,
      good: 'Email alerts work',
      bad: !checks.emailConfigured ? 'Email settings are missing' : !mail ? 'Email has not been tested yet' : `The last email failed. ${mail.error}`,
      fix: !checks.emailConfigured || mail ? 'In EmailJS, open Account, then Security. Under API Settings choose Server-side, and put your private key in Netlify as EMAILJS_PRIVATE_KEY. Redeploy, then send a test email.' : 'Send a test email below.',
    },
  ];
}

export const Overview: React.FC<{
  content: SiteContent; security: SecurityData | null; stats: StatsData | null; messages: Message[] | null;
  go: (section: string, itemId?: string) => void; onNewArticle: () => void;
}> = ({ content, security, stats, messages, go, onNewArticle }) => {
  const failing = security ? securityChecks(security).filter((c) => !c.ok) : [];
  const attention = needingAttention(content);
  const drafts = content.items.filter(isDraft);
  const todo = failing.length + attention.length;
  const week = stats?.days.slice(-7).reduce((n, d) => n + d.visitors, 0);
  const failed = security?.log.filter((e) => e.event.endsWith('failed') && Date.now() - new Date(e.at).getTime() < 7 * 864e5).length;
  const row = (item: Project, note: string) => (
    <li key={item.id}>
      <button type="button" onClick={() => go(sectionOf(item), item.id)} className="w-full text-left py-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight rounded">
        <span className="block font-medium group-hover:text-midnight">{item.title || 'Untitled'}</span>
        <span className="text-sm text-ink-muted">{note}</span>
      </button>
    </li>
  );
  return (
    <>
      <section className="border-b border-ink-line pb-8 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight max-w-[22ch] leading-tight text-balance">
          {!security ? 'Checking your site' : todo ? `${todo} ${todo === 1 ? 'thing needs' : 'things need'} your attention` : 'Everything looks good'}
        </h1>
        <p className="text-ink-muted mt-3">
          {week !== undefined && <>{week} {week === 1 ? 'visitor' : 'visitors'} this week. </>}
          {failed !== undefined && <>{failed || 'No'} failed login {failed === 1 ? 'attempt' : 'attempts'}. </>}
          {messages && <>{messages.length || 'No'} {messages.length === 1 ? 'message' : 'messages'} in your inbox.</>}
        </p>
        <Button look="primary" className="mt-6" onClick={onNewArticle}><PenLine size={16} /> New article</Button>
      </section>
      <div className="grid gap-12 xl:grid-cols-2">
        <div className="space-y-10 min-w-0">
          {todo > 0 && (
            <section>
              <h2 className="font-semibold mb-2">Fix these first</h2>
              <ul className="divide-y divide-ink-line">
                {failing.map((c) => (
                  <li key={c.bad}><button type="button" onClick={() => go('security')} className="w-full text-left py-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight rounded">
                    <span className="block font-medium group-hover:text-midnight">{c.bad}</span><span className="text-sm text-ink-muted">{c.fix}</span>
                  </button></li>
                ))}
                {attention.map(({ item, problems }) => row(item, `${problems.join('. ')}. Visitors can see this.`))}
              </ul>
            </section>
          )}
          {drafts.length > 0 && <section><h2 className="font-semibold mb-2">Drafts</h2><ul className="divide-y divide-ink-line">{drafts.map((d) => row(d, 'Only you can see this.'))}</ul></section>}
          {stats && <section><VisitorChart days={stats.days} /></section>}
        </div>
        <section className="min-w-0">
          <div className="flex justify-between items-baseline mb-2"><h2 className="font-semibold">Recent activity</h2><button type="button" onClick={() => go('security')} className="text-sm text-ink-muted hover:text-ink-text">See all</button></div>
          {security && <EventLog log={security.log.slice(0, 12)} />}
        </section>
      </div>
    </>
  );
};

const PAGE_NAMES: Record<string, string> = { home: 'Home page', writing: 'All articles', cv: 'CV downloads' };
export const Visitors: React.FC<{ stats: StatsData | null; error: string; reload: () => void; content: SiteContent }> = ({ stats, error, reload, content }) => {
  if (!stats) return <Loading error={error} retry={reload} />;
  const pageName = (key: string) => PAGE_NAMES[key] || content.items.find((i) => key === `${i.category}:${i.id}`)?.title || 'Removed page';
  const table = (title: string, rows: { key: string; count: number }[], name: (k: string) => string) => (
    <section>
      <h2 className="font-semibold mb-2">{title}</h2>
      {!rows.length ? <p className="text-sm text-ink-muted">Nothing yet.</p> : (
        <ul className="divide-y divide-ink-line text-sm">{rows.map((r) => <li key={r.key} className="flex justify-between gap-4 py-2.5"><span className="truncate">{name(r.key)}</span><span className="tabular-nums">{r.count}</span></li>)}</ul>
      )}
    </section>
  );
  return (
    <>
      <PageTitle title="Visitors" note="The last 30 days, in UTC. No cookies and no stored IP addresses. Your own visits don't count while you're logged in.">
        <Button onClick={reload}><RefreshCw size={15} /> Refresh</Button>
      </PageTitle>
      <VisitorChart days={stats.days} />
      <div className="grid gap-10 md:grid-cols-2 mt-12">
        {table('Most viewed', stats.pages, pageName)}
        {table('Where visitors come from', stats.sources, (k) => (k === 'Direct' ? 'Direct or unknown' : k))}
      </div>
    </>
  );
};

export const Messages: React.FC<{ messages: Message[] | null; incomplete: boolean; error: string; reload: () => void; notify: (m: string, bad?: boolean) => void }> = ({ messages, incomplete, error, reload, notify }) => {
  if (!messages) return <Loading error={error} retry={reload} />;
  const remove = async (m: Message) => {
    if (!confirm(`Delete the message from ${m.name}? This can't be undone.`)) return;
    try {
      await api('/api/messages', { id: m.id });
      notify('Message deleted');
    } catch (err) {
      notify((err as Error).message, true);
    }
    reload();
  };
  return (
    <>
      <PageTitle title="Messages" note="Everything sent through your contact form."><Button onClick={reload}><RefreshCw size={15} /> Refresh</Button></PageTitle>
      {incomplete && <p role="alert" className="text-sm text-warn mb-4">Older messages couldn't be loaded. Refresh to try again.</p>}
      {!messages.length && <Empty>No messages yet.</Empty>}
      <ul className="divide-y divide-ink-line border-y border-ink-line">
        {messages.map((m) => (
          <li key={m.id} className="py-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0"><p className="font-semibold break-words">{m.name}</p><p className="text-sm text-ink-muted break-all">{m.email}, {/^\d{4}-/.test(m.date) ? timeAgo(m.date) : m.date}</p></div>
              <div className="flex shrink-0">
                <a href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Your message on ryxvoid.xyz')}`} className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-ink-raised"><Mail size={15} /> Reply</a>
                <IconButton label={`Delete message from ${m.name}`} className="hover:text-bad" onClick={() => remove(m)}><Trash2 size={15} /></IconButton>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-line break-words max-w-[75ch] leading-relaxed">{m.message}</p>
          </li>
        ))}
      </ul>
    </>
  );
};

const NAMES: Record<string, string> = { home: 'home', about: 'about', skills: 'skills', education: 'education', experience: 'experience', services: 'expertise', achievements: 'achievements', items: 'projects, certificates and articles' };
const describe = (reason: string) => (reason === 'before-restore' ? 'Before a backup was restored' : `Before a change to ${reason.replace('save-', '').split('-').map((s) => NAMES[s] || s).join(', ')}`);

export const Backups: React.FC<{
  saved: SiteContent; dirty: boolean; getRevision: () => string; onSignedOut: () => void;
  accept: (content: SiteContent, revision: string) => void; setWork: (content: SiteContent) => void; notify: (m: string, bad?: boolean) => void;
}> = ({ saved, dirty, getRevision, onSignedOut, accept, setWork, notify }) => {
  const { data, error, load } = useLoad<{ backups: { id: string; at: number; reason: string }[] }>('/api/backups', onSignedOut);
  const [busy, setBusy] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const stamp = (at: number) => new Date(at).toISOString().slice(0, 16).replace(/[T:]/g, '-');

  const run = async (id: string, job: () => Promise<void>) => {
    setBusy(id);
    try { await job(); } catch (err) { notify((err as Error).message, true); } finally { setBusy(''); }
  };
  const restore = (id: string, at: number) => run(id, async () => {
    if (!confirm(`Put your site back to how it was on ${new Date(at).toLocaleString()}?${dirty ? ' Your unsaved changes will be lost.' : ''} What's live now is backed up first.`)) return;
    const result = await api('/api/backups', { id, baseRevision: getRevision() });
    accept(result.content, result.revision);
    notify('Backup restored');
    load();
  });
  const openFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    e.target.value = '';
    if (!chosen) return;
    try {
      const parsed = JSON.parse(await chosen.text());
      // A file of prepared changes: each one is merged into the item with the same id.
      if (Array.isArray(parsed.updates)) {
        const changes = new Map<string, Partial<Project>>(parsed.updates.map((u: Project) => [u.id, u]));
        const matched = saved.items.filter((i) => changes.has(i.id)).length;
        if (!matched) throw new Error();
        if (dirty && !confirm('This replaces your unsaved changes. Continue?')) return;
        setWork({ ...saved, items: saved.items.map((i) => ({ ...i, ...changes.get(i.id) })) });
        return notify(`${matched} ${matched === 1 ? 'item' : 'items'} updated. Check them, then save to put them live.`);
      }
      const content = parsed.content || parsed.record || parsed; // our files, or a saved copy of /api/data
      const known = Object.keys(saved).filter((k) => typeof content[k] === 'object' && content[k] && Array.isArray(content[k]) === Array.isArray((saved as any)[k]));
      if (!known.length) throw new Error();
      setWork({ ...saved, ...Object.fromEntries(known.map((k) => [k, content[k]])) });
      notify('File loaded. Check it, then save to put it live.');
    } catch {
      notify("That file isn't a backup of this site.", true);
    }
  };
  return (
    <>
      <PageTitle title="Backups" note="A copy is kept automatically before every save, up to the last 60. Messages are not included. Download a copy now and then, in case you ever lose access to Netlify.">
        <Button onClick={() => file.current?.click()}><Upload size={15} /> Load from file</Button>
        <Button look="primary" onClick={() => download(`ryxvoid-backup-${stamp(Date.now())}.json`, { at: Date.now(), content: saved })}><Download size={15} /> Download current</Button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={openFile} />
      </PageTitle>
      {!data ? <Loading error={error} retry={load} /> : !data.backups.length ? <Empty>No backups yet. The first one is made when you save a change.</Empty> : (
        <ul className="divide-y divide-ink-line border-y border-ink-line">
          {data.backups.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-3 py-3">
              <History size={16} className="text-ink-muted shrink-0" />
              <div className="flex-1 min-w-[14rem]"><p className="font-medium">{new Date(b.at).toLocaleString()}</p><p className="text-sm text-ink-muted">{describe(b.reason)}</p></div>
              <Button onClick={() => run(b.id, async () => download(`ryxvoid-backup-${stamp(b.at)}.json`, await api(`/api/backups?id=${encodeURIComponent(b.id)}`)))}>Download</Button>
              <Button busy={busy === b.id} onClick={() => restore(b.id, b.at)}>Restore</Button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export const Security: React.FC<{ data: SecurityData | null; error: string; reload: () => void; notify: (m: string, bad?: boolean) => void }> = ({ data, error, reload, notify }) => {
  const [busy, setBusy] = useState(false);
  if (!data) return <Loading error={error} retry={reload} />;
  const testEmail = async () => {
    setBusy(true);
    try {
      const result = await api<{ ok: boolean; error?: string }>('/api/security/test-email', {});
      notify(result.ok ? 'Test email sent. Check your inbox.' : result.error || 'The email failed', !result.ok);
    } catch (err) {
      notify((err as Error).message, true);
    }
    setBusy(false);
    reload();
  };
  const revoke = async () => {
    if (!confirm('Log out every device, including this one?')) return;
    try {
      await api('/api/security/revoke', {});
      window.location.reload();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };
  return (
    <>
      <PageTitle title="Security">
        <Button busy={busy} onClick={testEmail}><Mail size={15} /> Send test email</Button>
        <Button look="danger" onClick={revoke}>Log out everywhere</Button>
      </PageTitle>
      <ul className="divide-y divide-ink-line border-y border-ink-line mb-10">
        {securityChecks(data).map((c) => (
          <li key={c.good} className="flex gap-3 py-4">
            {c.ok ? <CheckCircle size={18} className="text-ok shrink-0 mt-0.5" aria-label="Good" /> : <AlertTriangle size={18} className="text-warn shrink-0 mt-0.5" aria-label="Needs attention" />}
            <div className="min-w-0"><p className="font-medium break-words">{c.ok ? c.good : c.bad}</p>{!c.ok && <p className="text-sm text-ink-muted mt-0.5">{c.fix}</p>}</div>
          </li>
        ))}
      </ul>
      <div className="flex justify-between items-center mb-2"><h2 className="font-semibold">Activity</h2><Button onClick={reload}><RefreshCw size={15} /> Refresh</Button></div>
      <EventLog log={data.log} />
    </>
  );
};
