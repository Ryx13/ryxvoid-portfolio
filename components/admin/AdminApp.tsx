import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Archive, Award, BarChart3, BookOpen, Briefcase, CheckCircle, Code, ExternalLink, FolderOpen, GraduationCap, Home, LayoutDashboard, LogOut, Mail, Search, ShieldCheck, Trophy, User, X, Zap, AlertTriangle } from 'lucide-react';
import { Message, SiteContent } from '../../types';
import { AdminLogin } from '../AdminLogin';
import { sectionOf } from './attention';
import { api, download } from './api';
import { AboutEditor, AchievementsEditor, EducationEditor, EditorProps, ExperienceEditor, HomeEditor, ServicesEditor, SkillsEditor } from './editors';
import { ItemsEditor, newItem } from './ItemsEditor';
import { Button, IconButton, field } from './ui';
import { useContentEditor } from './useContentEditor';
import { Backups, Messages, Overview, Security, SecurityData, StatsData, Visitors, useLoad } from './views';

const NAV = [
  { title: 'Watch', items: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard }, { id: 'visitors', label: 'Visitors', icon: BarChart3 }, { id: 'messages', label: 'Messages', icon: Mail },
  ] },
  { title: 'Publish', items: [
    { id: 'projects', label: 'Projects', icon: FolderOpen }, { id: 'certificates', label: 'Certificates', icon: Award }, { id: 'blog', label: 'Articles', icon: BookOpen }, { id: 'achievements', label: 'Achievements', icon: Trophy },
  ] },
  { title: 'Profile', items: [
    { id: 'home', label: 'Home', icon: Home }, { id: 'about', label: 'About', icon: User }, { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'education', label: 'Education', icon: GraduationCap }, { id: 'skills', label: 'Skills', icon: Code }, { id: 'services', label: 'Expertise', icon: Zap },
  ] },
  { title: 'Protect', items: [{ id: 'security', label: 'Security', icon: ShieldCheck }, { id: 'backups', label: 'Backups', icon: Archive }] },
];
const ALL = NAV.flatMap((g) => g.items);
const EDITORS: Record<string, React.FC<EditorProps>> = {
  home: HomeEditor, about: AboutEditor, experience: ExperienceEditor, education: EducationEditor,
  skills: SkillsEditor, services: ServicesEditor, achievements: AchievementsEditor,
};
const CATEGORY = { projects: 'project', certificates: 'certificate', blog: 'blog' } as const;

// Press Ctrl+K anywhere to jump to a section or an item.
const JumpTo: React.FC<{ content: SiteContent; go: (section: string, id?: string) => void; close: () => void }> = ({ content, go, close }) => {
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const options = [
    ...ALL.map((s) => ({ key: s.id, label: s.label, kind: 'Section', open: () => go(s.id) })),
    ...content.items.map((i) => ({ key: i.id, label: i.title || 'Untitled', kind: { project: 'Project', certificate: 'Certificate', blog: 'Article' }[i.category], open: () => go(sectionOf(i), i.id) })),
  ].filter((o) => o.label.toLowerCase().includes(query.toLowerCase())).slice(0, 9);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt((x) => Math.min(x + 1, options.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setAt((x) => Math.max(x - 1, 0)); }
    if (e.key === 'Enter' && options[at]) { options[at].open(); close(); }
  };
  return (
    <div className="fixed inset-0 z-[110] bg-black/70 flex justify-center items-start pt-[12vh] px-4" onClick={close}>
      <div role="dialog" aria-label="Jump to" className="w-full max-w-lg bg-ink-panel border border-ink-line rounded-xl p-2" onClick={(e) => e.stopPropagation()} onKeyDown={onKeyDown}>
        <input ref={input} aria-label="Search sections and content" value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }} placeholder="Jump to a section, project or article" className={field} />
        <ul className="mt-2">
          {options.map((o, i) => (
            <li key={o.key}><button type="button" tabIndex={-1} onMouseEnter={() => setAt(i)} onClick={() => { o.open(); close(); }} className={`w-full flex justify-between gap-4 px-3 py-2.5 rounded-md text-left text-sm ${i === at ? 'bg-ink-raised' : ''}`}><span className="truncate">{o.label}</span><span className="text-ink-muted shrink-0">{o.kind}</span></button></li>
          ))}
          {!options.length && <li className="px-3 py-4 text-sm text-ink-muted">Nothing matches.</li>}
        </ul>
      </div>
    </div>
  );
};

export default function AdminApp({ onExit }: { onExit: () => void }) {
  const [signedOut, setSignedOut] = useState(false);
  const onSignedOut = useCallback(() => setSignedOut(true), []);
  const editor = useContentEditor(onSignedOut);
  const { saved, work, dirty, saving, saveError } = editor;
  const [section, setSection] = useState('overview');
  const [openId, setOpenId] = useState<string | null>(null);
  const [jumping, setJumping] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; message: string; bad: boolean }[]>([]);
  const main = useRef<HTMLDivElement>(null);

  const security = useLoad<SecurityData>('/api/security/log', onSignedOut);
  const stats = useLoad<StatsData>('/api/stats', onSignedOut);
  const inbox = useLoad<{ messages: Message[]; incomplete: boolean }>('/api/messages', onSignedOut);

  const notify = useCallback((message: string, bad = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, message, bad }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), bad ? 9000 : 4000);
  }, []);
  const go = useCallback((id: string, item: string | null = null) => {
    setSection(id);
    setOpenId(item);
    main.current?.scrollTo(0, 0);
  }, []);
  useEffect(() => { main.current?.scrollTo(0, 0); }, [openId]);

  const saveAll = async () => { if (await editor.save()) { notify('Saved. Your site is up to date.'); security.load(); } };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'k') { e.preventDefault(); setJumping((j) => !j); }
      if (key === 's') { e.preventDefault(); if (dirty.length) saveAll(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const logout = async () => {
    if (dirty.length && !confirm('You have unsaved changes. Log out and lose them?')) return;
    try {
      await api('/api/auth/logout', {});
      onExit();
    } catch {
      notify("Couldn't log out. Check your connection and try again.", true);
    }
  };
  const resume = () => {
    setSignedOut(false);
    if (!work) editor.load(); // keep unsaved work if there is any
    security.load(); stats.load(); inbox.load();
  };

  const newArticle = () => {
    if (!work) return;
    const article = newItem('blog', work);
    editor.update('items', [...work.items, article]);
    go('blog', article.id);
  };

  const Editor = EDITORS[section];
  const body = !work || !saved ? (
    <div className="max-w-md py-20" role="status">
      <h1 className="text-xl font-bold">{editor.loadError ? "Your content couldn't be loaded" : 'Loading your content'}</h1>
      <p className="text-ink-muted mt-2">{editor.loadError ? `${editor.loadError}. Editing stays locked, so nothing can be overwritten.` : 'Editing opens once your live content is here.'}</p>
      {editor.loadError && <Button look="primary" className="mt-6" onClick={editor.load}>Try again</Button>}
    </div>
  ) : section === 'overview' ? <Overview content={saved} security={security.data} stats={stats.data} messages={inbox.data?.messages || null} go={go} onNewArticle={newArticle} />
    : section === 'visitors' ? <Visitors stats={stats.data} error={stats.error} reload={stats.load} content={saved} />
    : section === 'messages' ? <Messages messages={inbox.data?.messages || null} incomplete={Boolean(inbox.data?.incomplete)} error={inbox.error} reload={inbox.load} notify={notify} />
    : section === 'security' ? <Security data={security.data} error={security.error} reload={security.load} notify={notify} />
    : section === 'backups' ? <Backups saved={saved} dirty={dirty.length > 0} getRevision={editor.getRevision} onSignedOut={onSignedOut} accept={editor.accept} setWork={editor.setWork} notify={notify} />
    : section in CATEGORY ? <ItemsEditor key={section} category={CATEGORY[section as keyof typeof CATEGORY]} content={work} update={editor.update} save={editor.save} saving={saving} openId={openId} setOpenId={setOpenId} notify={notify} />
    : Editor ? <Editor content={work} update={editor.update} /> : null;

  return (
    <div className="fixed inset-0 z-[60] bg-ink text-ink-text flex flex-col lg:flex-row">
      <nav aria-label="Admin" className="shrink-0 bg-ink-panel border-b lg:border-b-0 lg:border-r border-ink-line lg:w-56 flex lg:flex-col lg:overflow-y-auto">
        <div className="hidden lg:block px-5 pt-6 pb-4"><p className="font-bold text-lg tracking-tight">ryxvoid</p><p className="text-sm text-ink-muted">Control room</p></div>
        <div className="flex lg:block flex-1 min-w-0 overflow-x-auto lg:overflow-visible p-2 lg:px-3">
          {NAV.map((group) => (
            <div key={group.title} className="flex lg:block lg:mb-5 shrink-0">
              <p className="hidden lg:block px-2 mb-1 text-xs font-medium text-ink-muted">{group.title}</p>
              {group.items.map(({ id, label, icon: Icon }) => {
                const count = id === 'messages' ? inbox.data?.messages.length : 0;
                return (
                  <button key={id} type="button" aria-current={section === id ? 'page' : undefined} onClick={() => go(id)}
                    className={`shrink-0 lg:w-full flex items-center gap-2.5 px-3 lg:px-2 py-2 rounded-md text-sm whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight ${section === id ? 'bg-ink-raised font-semibold' : 'text-ink-muted hover:text-ink-text'}`}>
                    <Icon size={16} className={section === id ? 'text-midnight' : ''} /> {label}
                    {!!count && <span className="ml-auto text-xs tabular-nums text-ink-muted">{count}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex lg:block items-center p-2 lg:p-3 border-l lg:border-l-0 lg:border-t border-ink-line shrink-0">
          <button type="button" onClick={() => setJumping(true)} aria-label="Jump to" className="flex items-center gap-2.5 px-2 py-2 text-sm text-ink-muted hover:text-ink-text lg:w-full"><Search size={16} /><span className="hidden lg:inline">Jump to</span><kbd className="hidden lg:inline ml-auto text-xs font-sans">Ctrl K</kbd></button>
          <a href="/?site" target="_blank" rel="noopener" aria-label="View site" className="flex items-center gap-2.5 px-2 py-2 text-sm text-ink-muted hover:text-ink-text lg:w-full"><ExternalLink size={16} /><span className="hidden lg:inline">View site</span></a>
          <button type="button" onClick={logout} aria-label="Log out" className="flex items-center gap-2.5 px-2 py-2 text-sm text-ink-muted hover:text-ink-text lg:w-full"><LogOut size={16} /><span className="hidden lg:inline">Log out</span></button>
        </div>
      </nav>

      <div className="flex-1 min-h-0 min-w-0 flex flex-col">
        <main ref={main} className="flex-1 overflow-y-auto"><div className="max-w-6xl px-5 md:px-10 py-8 md:py-10">{body}</div></main>
        {work && (dirty.length > 0 || saveError) && (
          <div className="shrink-0 border-t border-ink-line bg-ink-panel px-5 md:px-10 py-3 flex flex-wrap items-center gap-3">
            <p role={saveError ? 'alert' : 'status'} className={`flex-1 min-w-[14rem] text-sm ${saveError ? 'text-bad' : ''}`}>
              {saveError ? `Not saved. ${saveError.message}.${saveError.conflict ? ' Download your version, then load the live one.' : ''}` : 'You have unsaved changes.'}
            </p>
            {saveError?.conflict ? (
              <>
                <Button onClick={() => download('ryxvoid-my-unsaved-version.json', { at: Date.now(), content: work })}>Download my version</Button>
                <Button look="primary" onClick={editor.load}>Load live version</Button>
              </>
            ) : (
              <>
                <Button onClick={() => confirm('Discard every unsaved change?') && editor.discard()}>Discard</Button>
                <Button look="primary" busy={saving} onClick={saveAll}>Save changes</Button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="fixed bottom-20 right-4 z-[120] space-y-2 max-w-sm" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="flex items-start gap-3 bg-ink-raised border border-ink-line rounded-lg pl-4 pr-1 py-2 text-sm">
            {t.bad ? <AlertTriangle size={16} className="text-bad shrink-0 mt-2" /> : <CheckCircle size={16} className="text-ok shrink-0 mt-2" />}
            <span className="flex-1 py-1.5 break-words">{t.message}</span>
            <IconButton label="Dismiss" onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}><X size={14} /></IconButton>
          </div>
        ))}
      </div>

      {jumping && work && <JumpTo content={work} go={go} close={() => setJumping(false)} />}
      {signedOut && <AdminLogin note="Your session ended. Log in to carry on. Unsaved changes are still here." onLogin={resume} onCancel={() => { if (!dirty.length || confirm('Leave and lose your unsaved changes?')) onExit(); }} />}
    </div>
  );
}
