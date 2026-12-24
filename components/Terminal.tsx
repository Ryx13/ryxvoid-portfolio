import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Project } from '../types';
import { useData } from './DataContext';
import { publishedArticles } from './content';

export interface ShellActions {
  onOpen: (item: Project) => void;
  onRequestAuth: () => void;
  onExit?: () => void;
}
interface Line { text: string; kind?: 'input' | 'error' | 'dim' | 'title'; run?: () => void }

const HINTS = ['experience', 'projects', 'writing', 'labs', 'cv'];
const ALIASES = ['articles', 'blog', 'certificates', 'resume'];
const PROMPT = 'visitor@ryxvoid:~$';

// A small shell over the site's real content. Used on the first screen and in
// the pop-up window behind the logo.
export const Shell: React.FC<ShellActions & { autoFocus?: boolean; className?: string }> = ({ onOpen, onRequestAuth, onExit, autoFocus, className = '' }) => {
  const { home, about, skills, education, experience, achievements, projects, certificates, items } = useData();
  const articles = publishedArticles(items);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const numbered = useRef<Project[]>([]);

  const listing = (title: string, list: Project[]): Line[] => {
    numbered.current = list;
    if (!list.length) return [{ text: 'Nothing here yet.', kind: 'dim' }];
    return [{ text: title, kind: 'title' }, ...list.map((p, i) => ({ text: `${i + 1}  ${p.title}`, run: () => onOpen(p) })), { text: 'Click one, or type "open 1".', kind: 'dim' as const }];
  };

  const commands: Record<string, { help?: string; run: (args: string[]) => Line[] }> = {
    whoami: { help: 'who I am', run: () => [{ text: about.title || home.titleLine1, kind: 'title' }, { text: home.role }, { text: home.description }, ...(home.badge ? [{ text: home.badge }] : [])] },
    experience: { help: 'where I have worked', run: () => experience.flatMap((e) => [{ text: `${e.role}, ${e.company}`, kind: 'title' as const }, { text: e.year, kind: 'dim' as const }]) },
    projects: { help: 'things I built', run: () => listing('Projects', projects) },
    writing: { help: 'articles and write-ups', run: () => listing('Writing', articles) },
    certs: { help: 'certificates', run: () => listing('Certificates', certificates) },
    skills: { help: 'tools I use', run: () => [{ text: skills.map((s) => s.name).join('  ') }] },
    labs: {
      help: 'HTB, THM and CTFs',
      run: () => {
        const count = (p: string) => achievements.filter((a) => a.platform === p).length;
        const rows = [['Hack The Box machines', count('HTB')], ['TryHackMe rooms', count('THM')], ['CTF events', count('CTF')]].filter(([, n]) => n);
        return rows.length ? rows.map(([name, n]) => ({ text: `${n}  ${name}` })) : [{ text: 'Nothing here yet.', kind: 'dim' }];
      },
    },
    education: { run: () => education.map((e) => ({ text: `${e.year}  ${e.title}, ${e.institution}` })) },
    cv: {
      help: 'download my CV',
      run: () => {
        if (!home.resumeUrl || home.resumeUrl === '#') return [{ text: 'The CV is not available right now.', kind: 'error' }];
        const link = Object.assign(document.createElement('a'), { href: home.resumeUrl, download: '' });
        document.body.append(link);
        link.click();
        link.remove();
        return [{ text: 'Downloading the CV.' }];
      },
    },
    contact: {
      help: 'how to reach me',
      run: () => [
        ...(home.emailAddress ? [{ text: home.emailAddress, run: () => { window.location.href = `mailto:${home.emailAddress}`; } }] : []),
        ...[home.githubUrl, home.linkedinUrl].filter(Boolean).map((url) => ({ text: String(url).replace(/^https?:\/\//, ''), run: () => { window.open(url, '_blank', 'noopener'); } })),
      ],
    },
    open: {
      run: ([n]) => {
        const item = numbered.current[Number(n) - 1];
        if (!item) return [{ text: 'Run "projects", "writing" or "certs" first, then "open 1".', kind: 'error' }];
        onOpen(item);
        return [{ text: `Opening ${item.title}` }];
      },
    },
    help: { run: () => [...Object.entries(commands).filter(([name, c]) => c.help && !ALIASES.includes(name)).map(([name, c]) => ({ text: `${name.padEnd(12)}${c.help}`, run: () => execute(name) })), { text: `${'clear'.padEnd(12)}empty the screen`, run: () => execute('clear') }] },
    ls: { run: () => [{ text: 'experience  projects  writing  certs  labs  cv' }] },
    date: { run: () => [{ text: new Date().toString() }] },
    sudo: { run: () => [{ text: 'visitor is not in the sudoers file. This incident will be reported.', kind: 'error' }] },
    admin: { run: () => { setTimeout(onRequestAuth, 400); return [{ text: 'Opening login', kind: 'dim' }]; } },
  };
  Object.assign(commands, { articles: commands.writing, blog: commands.writing, certificates: commands.certs, resume: commands.cv, login: commands.admin, su: commands.admin });

  const execute = (text: string) => {
    const [name = '', ...args] = text.trim().split(/\s+/);
    setInput('');
    if (!name) return;
    setPast((p) => { setAt(p.length + 1); return [...p, text]; });
    const key = name.toLowerCase();
    if (key === 'clear') return setLines([]);
    if (key === 'exit' && onExit) return onExit();
    const command = Object.hasOwn(commands, key) ? commands[key] : undefined;
    const output: Line[] = command ? command.run(args) : [{ text: `${name}: command not found. Type "help" to see what works.`, kind: 'error' }];
    setLines((l) => [...l.slice(-150), { text, kind: 'input' }, ...output]);
  };

  useEffect(() => {
    setLines([{ text: 'help', kind: 'input' }, ...commands.help.run([])]);
    if (autoFocus) field.current?.focus();
    // The greeting is shown once; later content changes don't replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [lines]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') execute(input);
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.min(past.length, Math.max(0, at + (e.key === 'ArrowUp' ? -1 : 1)));
      setAt(next);
      setInput(past[next] || '');
    }
    if (e.key === 'Tab' && input) {
      const match = Object.keys(commands).find((c) => commands[c].help && c.startsWith(input.toLowerCase()));
      if (match && match !== input) { e.preventDefault(); setInput(match); }
    }
  };
  const look = { input: 'text-white', error: 'text-[#ff8f70]', dim: 'text-gray-500', title: 'text-[#a98bff] font-semibold' };

  return (
    <div className={`flex flex-col min-h-0 text-left font-mono text-sm leading-relaxed ${className}`}>
      <div ref={box} role="log" aria-label="Terminal output" onClick={() => !window.getSelection()?.toString() && field.current?.focus({ preventScroll: true })} className="flex-1 min-h-0 overflow-y-auto p-5 cursor-text">
        {lines.map((line, i) => (
          <div key={i} className={`whitespace-pre-wrap break-words ${line.kind === 'input' && i > 0 ? 'mt-3' : ''} ${line.kind ? look[line.kind] : 'text-gray-300'}`}>
            {line.kind === 'input' && <span className="text-[#5fe3a1]">{PROMPT} </span>}
            {line.run ? <button type="button" onClick={line.run} className="text-left whitespace-pre-wrap hover:text-white hover:underline underline-offset-4 focus:outline-none focus-visible:underline focus-visible:text-white">{line.text}</button> : line.text}
          </div>
        ))}
        <label className="flex gap-2 mt-3 text-[#5fe3a1]">
          <span className="shrink-0">{PROMPT}</span>
          <input ref={field} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} aria-label="Type a command" autoComplete="off" autoCapitalize="none" spellCheck={false} className="flex-1 min-w-0 bg-transparent text-white outline-none caret-[#a98bff]" />
        </label>
      </div>
      <div className="flex flex-wrap gap-2 p-4 pt-0 font-sans">
        {HINTS.map((h) => <button key={h} type="button" onClick={() => execute(h)} className="rounded-md px-3 py-1.5 bg-white/10 text-gray-200 hover:bg-midnight hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white">{h}</button>)}
      </div>
    </div>
  );
};

export const TerminalModal: React.FC<ShellActions & { onClose: () => void }> = ({ onClose, ...actions }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Terminal" onClick={(e) => e.stopPropagation()} className="w-full max-w-4xl h-[min(600px,85vh)] flex flex-col bg-[#0e0c14] rounded-xl ring-1 ring-white/15 overflow-hidden">
        <div className="flex items-center justify-between pl-5 pr-2 py-2 border-b border-white/10 text-sm text-gray-400"><span>Terminal</span><button type="button" aria-label="Close terminal" onClick={onClose} className="p-2 rounded-md hover:bg-white/10 hover:text-white"><X size={18} /></button></div>
        <Shell {...actions} onExit={onClose} autoFocus className="flex-1" />
      </div>
    </div>
  );
};
