import React, { useId, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { api } from './api';
import { useDrag } from './useDrag';

const focus = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight';
export const field = `w-full bg-ink border border-ink-line rounded-md px-3 py-2.5 text-ink-text text-sm placeholder:text-ink-muted/60 [color-scheme:dark] ${focus}`;

const LOOKS = {
  primary: 'bg-midnight text-white hover:bg-[#7c4af0]',
  quiet: 'border border-ink-line text-ink-text hover:bg-ink-raised',
  danger: 'border border-bad/50 text-bad hover:bg-bad/10',
};

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { look?: keyof typeof LOOKS; busy?: boolean }> = ({
  look = 'quiet', busy, className = '', children, disabled, ...rest
}) => (
  <button
    type="button"
    disabled={disabled || busy}
    className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${focus} ${LOOKS[look]} ${className}`}
    {...rest}
  >
    {busy && <RefreshCw size={15} className="animate-spin" />}
    {children}
  </button>
);

export const IconButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }> = ({ label, className = '', ...rest }) => (
  <button type="button" aria-label={label} title={label} className={`p-2 rounded-md text-ink-muted hover:text-ink-text hover:bg-ink-raised disabled:opacity-30 transition-colors ${focus} ${className}`} {...rest} />
);

export const PageTitle: React.FC<{ title: string; note?: string; children?: React.ReactNode }> = ({ title, note, children }) => (
  <header className="flex flex-wrap items-start justify-between gap-4 mb-8">
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {note && <p className="text-sm text-ink-muted mt-1 max-w-[65ch]">{note}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </header>
);

const Labelled: React.FC<{ id: string; label: string; hint?: string; children: React.ReactNode }> = ({ id, label, hint, children }) => (
  <div className="w-full min-w-0">
    <label htmlFor={id} className="block text-sm font-medium text-ink-muted mb-1.5">{label}</label>
    {children}
    {hint && <p className="text-xs text-ink-muted mt-1.5">{hint}</p>}
  </div>
);

interface TextProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  type?: string;
}

export const Text: React.FC<TextProps> = ({ label, value, onChange, hint, placeholder, type = 'text' }) => {
  const id = useId();
  return (
    <Labelled id={id} label={label} hint={hint}>
      <input id={id} type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={field} />
    </Labelled>
  );
};

export const LongText: React.FC<TextProps & { rows?: number; mono?: boolean }> = ({ label, value, onChange, hint, placeholder, rows = 4, mono }) => {
  const id = useId();
  return (
    <Labelled id={id} label={label} hint={hint}>
      <textarea id={id} rows={rows} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${field} leading-relaxed resize-y ${mono ? 'font-mono' : ''}`} />
    </Labelled>
  );
};

export const Select: React.FC<TextProps & { options: string[] }> = ({ label, value = '', onChange, options }) => {
  const id = useId();
  return (
    <Labelled id={id} label={label}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={field}>
        {(options.includes(value) ? options : [value, ...options]).map((o) => <option key={o} value={o}>{o || 'Choose one'}</option>)}
      </select>
    </Labelled>
  );
};

export const ImageField: React.FC<TextProps> = ({ label, value, onChange, hint, placeholder = 'https://' }) => {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    if (file.size > 4 * 1024 * 1024) return setError('That image is over 4 MB. Make it smaller and try again.');
    setBusy(true);
    try {
      const form = new FormData();
      form.append('image', file);
      onChange((await api<{ url: string }>('/api/upload-image', form)).url);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Labelled id={id} label={label} hint={hint}>
      <div className="flex gap-2">
        <input id={id} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={field} />
        <label className="shrink-0 inline-flex items-center gap-2 px-3 rounded-md border border-ink-line text-sm cursor-pointer hover:bg-ink-raised focus-within:ring-2 focus-within:ring-midnight">
          {busy ? <RefreshCw size={15} className="animate-spin" /> : <Upload size={15} />} Upload
          <input type="file" className="sr-only" accept="image/png,image/jpeg,image/gif,image/webp" onChange={upload} disabled={busy} />
        </label>
      </div>
      {error && <p role="alert" className="text-xs text-bad mt-1.5">{error}</p>}
    </Labelled>
  );
};

export const Tags: React.FC<{ label: string; tags?: string[]; onChange: (tags: string[]) => void }> = ({ label, tags = [], onChange }) => {
  const id = useId();
  const [input, setInput] = useState('');
  const add = () => {
    if (input.trim()) onChange([...tags, input.trim()]);
    setInput('');
  };
  return (
    <Labelled id={id} label={label} hint="Press Enter to add each one.">
      <div className="flex flex-wrap gap-2 bg-ink border border-ink-line rounded-md p-2 focus-within:ring-2 focus-within:ring-midnight">
        {tags.map((tag, i) => (
          <span key={`${tag}-${i}`} className="inline-flex items-center gap-1 bg-ink-raised rounded pl-2 pr-1 py-1 text-sm">
            {tag}
            <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(tags.filter((_, x) => x !== i))} className={`p-0.5 rounded text-ink-muted hover:text-ink-text ${focus}`}><X size={13} /></button>
          </span>
        ))}
        <input
          id={id}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
          className="flex-1 min-w-[8rem] bg-transparent px-1 py-1 text-sm outline-none"
        />
      </div>
    </Labelled>
  );
};

// Shared behaviour for every list on the site: add, change, move, remove.
export function ListEditor<T extends { id: string }>({ title, note, addLabel, items, create, onChange, name, children, columns = false }: {
  title: string;
  note?: string;
  addLabel: string;
  items: T[];
  create: () => T;
  onChange: (items: T[]) => void;
  name: (item: T) => string;
  children: (item: T, set: (change: Partial<T>) => void) => React.ReactNode;
  columns?: boolean;
}) {
  const drag = useDrag(items, onChange);
  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  return (
    <>
      <PageTitle title={title} note={note}>
        <Button look="primary" onClick={() => onChange([...items, create()])}><Plus size={16} /> {addLabel}</Button>
      </PageTitle>
      {!items.length && <Empty>Nothing here yet. Use “{addLabel}” to start.</Empty>}
      <ul className={columns ? 'grid gap-4 md:grid-cols-2 2xl:grid-cols-3' : 'space-y-4'}>
        {items.map((item, i) => (
          <li key={item.id} {...drag.row(i)} className={`border border-ink-line rounded-lg p-4 pt-2 ${drag.look(i)}`}>
            <div className="flex items-center justify-between mb-2">
              <span {...drag.handle(i)} title="Drag to reorder" className="shrink-0 -ml-1 mr-2 p-1 cursor-grab active:cursor-grabbing text-ink-muted hover:text-ink-text"><GripVertical size={16} /></span>
              <p className="flex-1 font-semibold text-sm truncate">{name(item) || 'Untitled'}</p>
              <div className="flex shrink-0 -mr-2">
                <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></IconButton>
                <IconButton label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></IconButton>
                <IconButton label={`Remove ${name(item)}`} className="hover:text-bad" onClick={() => onChange(items.filter((x) => x.id !== item.id))}><Trash2 size={15} /></IconButton>
              </div>
            </div>
            {children(item, (change) => onChange(items.map((x) => (x.id === item.id ? { ...x, ...change } : x))))}
          </li>
        ))}
      </ul>
    </>
  );
}

export const Empty: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="border border-dashed border-ink-line rounded-lg px-6 py-12 text-center text-sm text-ink-muted">{children}</p>
);

export const newId = () => Date.now().toString();
