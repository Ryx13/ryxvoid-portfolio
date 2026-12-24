import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Eye, GripVertical, Link2, Plus, Search, Trash2 } from 'lucide-react';
import { ContentBlock, Project, SiteContent } from '../../types';
import { itemPath } from '../../shared/item-path.mjs';
import { ProjectDetailView } from '../Showcase';
import { ACCENTS } from '../content';
import { isDraft, problemsIn } from './attention';
import { Button, Empty, IconButton, ImageField, LongText, PageTitle, Tags, Text, field, newId } from './ui';
import { useDrag } from './useDrag';

const WORDS = {
  project: { title: 'Projects', one: 'project' },
  certificate: { title: 'Certificates', one: 'certificate' },
  blog: { title: 'Articles', one: 'article' },
};
const BLOCKS: { type: ContentBlock['type']; label: string }[] = [
  { type: 'text', label: 'Text' }, { type: 'header', label: 'Heading' }, { type: 'list', label: 'List' },
  { type: 'code', label: 'Code' }, { type: 'image', label: 'Image' }, { type: 'quote', label: 'Quote' },
  { type: 'note', label: 'Note' }, { type: 'replay', label: 'Terminal replay' },
];
const HIGHLIGHTS = [
  { key: 'problem', label: 'The problem' }, { key: 'built', label: 'What I built' }, { key: 'result', label: 'The result' },
] as const;
const showDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
// Local date parts, so the day never shifts with the time zone.
const inputDate = (text?: string) => {
  const d = new Date(text || '');
  if (Number.isNaN(d.getTime())) return '';
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
};

export const newItem = (category: Project['category'], content: SiteContent): Project => ({
  id: newId(), number: String(content.items.filter((i) => i.category === category).length + 1).padStart(2, '0'), title: '',
  role: content.about.title || '', category, description: '', thumbnailUrl: '', techStack: [], keyFeatures: [],
  contentBlocks: [{ type: 'text', value: '' }], date: showDate(new Date()), status: 'draft',
});

export const StatusTag: React.FC<{ item: Project }> = ({ item }) => (
  <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${isDraft(item) ? 'text-warn' : 'text-ok'}`}>
    <span className={`w-2 h-2 rounded-full ${isDraft(item) ? 'border border-warn' : 'bg-ok'}`} />
    {isDraft(item) ? 'Draft' : 'Published'}
  </span>
);

export const ItemsEditor: React.FC<{
  category: Project['category'];
  content: SiteContent;
  update: (section: 'items', items: Project[]) => void;
  save: (next: SiteContent) => Promise<boolean>;
  saving: boolean;
  openId: string | null;
  setOpenId: (id: string | null) => void;
  notify: (message: string) => void;
}> = ({ category, content, update, save, saving, openId, setOpenId, notify }) => {
  const [query, setQuery] = useState('');
  const [previewing, setPreviewing] = useState(false);
  const words = WORDS[category];
  const mine = content.items.filter((i) => i.category === category);
  const item = mine.find((i) => i.id === openId);

  const create = () => {
    const fresh = newItem(category, content);
    update('items', [...content.items, fresh]);
    setOpenId(fresh.id);
  };
  const setOrder = (order: Project[]) => {
    const queue = [...order];
    update('items', content.items.map((i) => (i.category === category ? queue.shift()! : i)));
  };
  const drag = useDrag(mine, setOrder);

  if (item) {
    const set = (change: Partial<Project>) => update('items', content.items.map((i) => (i.id === item.id ? { ...i, ...change } : i)));
    const blocks = item.contentBlocks || [];
    const setBlock = (i: number, change: object) => set({ contentBlocks: blocks.map((b, x) => (x === i ? { ...b, ...change } as ContentBlock : b)) });
    const moveBlock = (i: number, by: number) => {
      const next = [...blocks];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      set({ contentBlocks: next });
    };
    const setStatus = async (status: 'draft' | 'published') => {
      if (status === 'published' && problemsIn(item).length &&
        !confirm(`Visitors will see these problems:\n\n${problemsIn(item).join('\n')}\n\nPublish anyway?`)) return;
      const next = { ...content, items: content.items.map((i) => (i.id === item.id ? { ...i, status } : i)) };
      if (await save(next)) notify(status === 'published' ? 'Published' : 'Moved to drafts');
    };
    const remove = () => {
      if (!confirm(`Remove “${item.title || 'Untitled'}”? It leaves the site when you save. You can get it back from Backups.`)) return;
      update('items', content.items.filter((i) => i.id !== item.id));
      setOpenId(null);
    };

    return (
      <>
        {previewing && <ProjectDetailView project={item} onBack={() => setPreviewing(false)} />}
        <button type="button" onClick={() => setOpenId(null)} className="flex items-center gap-2 text-sm text-ink-muted hover:text-ink-text mb-4"><ArrowLeft size={16} /> {words.title}</button>
        <PageTitle title={item.title || `Untitled ${words.one}`}>
          <Button onClick={() => setPreviewing(true)}><Eye size={16} /> Preview</Button>
          {isDraft(item)
            ? <Button look="primary" busy={saving} onClick={() => setStatus('published')}>Publish</Button>
            : <Button busy={saving} onClick={() => setStatus('draft')}>Move to drafts</Button>}
        </PageTitle>
        <div className="-mt-4 mb-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <StatusTag item={item} />
          {!isDraft(item) && (
            <button type="button" className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink-text"
              onClick={() => navigator.clipboard.writeText(location.origin + itemPath(item)).then(() => notify('Link copied'), () => notify("Couldn't copy the link"))}>
              <Link2 size={13} /> Copy link
            </button>
          )}
          {problemsIn(item).map((p) => <span key={p} className="text-xs text-warn">{p}</span>)}
        </div>

        <div className="grid gap-10 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="space-y-5">
            <Text label="Title" value={item.title} onChange={(title) => set({ title })} />
            <LongText label="Summary" value={item.description} onChange={(description) => set({ description })} rows={3} hint="Shown on the card, in Google and when the link is shared." />
            <ImageField label="Cover image" value={item.thumbnailUrl} onChange={(thumbnailUrl) => set({ thumbnailUrl })} />
            {item.thumbnailUrl && <img src={item.thumbnailUrl} alt="" className="w-full h-40 object-cover rounded-md" />}
            <Text label={category === 'blog' ? 'Author' : category === 'certificate' ? 'Issued by' : 'Your role'} value={item.role} onChange={(role) => set({ role })} />
            <div className="grid grid-cols-2 gap-4">
              <Text label="Date" type="date" value={inputDate(item.date)} onChange={(v) => v && set({ date: showDate(new Date(`${v}T12:00:00`)) })} hint={item.date && !inputDate(item.date) ? `Shown as “${item.date}”` : undefined} />
              <Text label="Number" value={item.number} onChange={(number) => set({ number })} />
            </div>
            <Tags label={category === 'blog' ? 'Topics' : 'Tools and skills'} tags={item.techStack} onChange={(techStack) => set({ techStack })} />
            {category !== 'blog' && <Tags label="Key features" tags={item.keyFeatures} onChange={(keyFeatures) => set({ keyFeatures })} />}
            {category === 'project' && <Text label="Live site" value={item.link} onChange={(link) => set({ link })} placeholder="https://" />}
            {category === 'project' && <Text label="Source code" value={item.githubLink} onChange={(githubLink) => set({ githubLink })} placeholder="https://" />}
            {category === 'blog' && (
              <fieldset>
                <legend className="text-sm font-medium text-ink-muted mb-2">Article colour</legend>
                <div className="flex flex-wrap gap-2">
                  {['', ...Object.keys(ACCENTS)].map((name) => (
                    <button key={name} type="button" aria-pressed={(item.accent || '') === name} onClick={() => set({ accent: name })} style={name ? { background: ACCENTS[name as keyof typeof ACCENTS] } : undefined}
                      className={`h-10 px-3 rounded-md text-sm font-semibold ${name ? 'text-black' : 'border border-ink-line'} ${(item.accent || '') === name ? 'ring-2 ring-white ring-offset-2 ring-offset-ink' : ''}`}>{name || 'Automatic'}</button>
                  ))}
                </div>
              </fieldset>
            )}
            {category === 'project' && (
              <fieldset className="space-y-4 border border-ink-line rounded-lg p-4">
                <legend className="px-1 text-sm font-semibold">At a glance</legend>
                <p className="text-xs text-ink-muted">One or two sentences each. Left empty, they are taken from your content below.</p>
                {HIGHLIGHTS.map(({ key, label }) => <LongText key={key} label={label} rows={2} value={item.highlights?.[key]} onChange={(v) => set({ highlights: { ...item.highlights, [key]: v } })} />)}
              </fieldset>
            )}
          </div>

          <div>
            <h2 className="font-semibold mb-4">Content</h2>
            <ol className="space-y-4">
              {blocks.map((block, i) => {
                const label = BLOCKS.find((b) => b.type === block.type)?.label || 'Block';
                return (
                  <li key={i} className="border-l-2 border-ink-line pl-4">
                    <div className="flex justify-end -mb-8 relative">
                      <IconButton label={`Move ${label} up`} disabled={i === 0} onClick={() => moveBlock(i, -1)}><ArrowUp size={14} /></IconButton>
                      <IconButton label={`Move ${label} down`} disabled={i === blocks.length - 1} onClick={() => moveBlock(i, 1)}><ArrowDown size={14} /></IconButton>
                      <IconButton label={`Remove ${label}`} className="hover:text-bad" onClick={() => set({ contentBlocks: blocks.filter((_, x) => x !== i) })}><Trash2 size={14} /></IconButton>
                    </div>
                    {block.type === 'text' && <LongText label={label} value={block.value} onChange={(value) => setBlock(i, { value })} rows={Math.min(14, Math.max(4, Math.ceil(block.value.length / 75)))} hint={i === 0 ? '**bold**, `code`, [link text](https://address)' : undefined} />}
                    {block.type === 'header' && <Text label={label} value={block.value} onChange={(value) => setBlock(i, { value })} />}
                    {block.type === 'list' && <LongText label={label} value={block.items.join('\n')} onChange={(v) => setBlock(i, { items: v.split('\n') })} hint="One item per line." />}
                    {(block.type === 'quote' || block.type === 'replay') && (
                      <div className="space-y-3">
                        <LongText label={label} mono={block.type === 'replay'} rows={block.type === 'replay' ? 10 : 2} value={block.value} onChange={(value) => setBlock(i, { value })} hint={block.type === 'replay' ? 'Paste real terminal output. Lines starting with "$ " are typed out. Remove passwords, keys and client details first.' : 'A short line to stand out.'} />
                        <Text label={block.type === 'quote' ? 'Who said it' : 'Caption'} value={block.caption} onChange={(caption) => setBlock(i, { caption })} />
                      </div>
                    )}
                    {block.type === 'note' && <LongText label={label} rows={3} value={block.value} onChange={(value) => setBlock(i, { value })} hint="Shown in a coloured box. Good for tips and warnings." />}
                    {block.type === 'code' && (
                      <div className="space-y-3">
                        <LongText mono label={label} value={block.value} onChange={(value) => setBlock(i, { value })} rows={8} />
                        <Text label="Language" value={block.language} onChange={(language) => setBlock(i, { language })} />
                      </div>
                    )}
                    {block.type === 'image' && (
                      <div className="space-y-3">
                        <ImageField label={label} value={block.value} onChange={(value) => setBlock(i, { value })} />
                        <Text label="Caption" value={block.caption} onChange={(caption) => setBlock(i, { caption })} hint="Also read out to people using a screen reader." />
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            <div className="flex flex-wrap gap-2 mt-6">
              {BLOCKS.map(({ type, label }) => (
                <Button key={type} onClick={() => set({ contentBlocks: [...blocks, (type === 'list' ? { type, items: [''] } : { type, value: '' }) as ContentBlock] })}><Plus size={14} /> {label}</Button>
              ))}
            </div>
            <div className="mt-12 pt-6 border-t border-ink-line"><Button look="danger" onClick={remove}><Trash2 size={15} /> Remove this {words.one}</Button></div>
          </div>
        </div>
      </>
    );
  }

  const shown = mine.filter((i) => `${i.title} ${i.techStack?.join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  const moveItem = (from: Project, by: number) => {
    const at = mine.indexOf(from);
    const order = [...mine];
    [order[at], order[at + by]] = [order[at + by], order[at]];
    setOrder(order);
  };
  // Articles are shown newest first, so only projects and certificates have an order.
  const ordered = category !== 'blog' && !query;
  return (
    <>
      <PageTitle title={words.title} note={`${category === 'blog' ? 'Shown newest first, by date.' : 'Drag to change the order on the site.'} A new ${words.one} stays a draft until you publish it.`}>
        <Button look="primary" onClick={create}><Plus size={16} /> New {words.one}</Button>
      </PageTitle>
      {mine.length > 3 && (
        <div className="relative mb-4 max-w-sm">
          <Search size={15} className="absolute left-3 top-3.5 text-ink-muted" />
          <input aria-label={`Search ${words.title.toLowerCase()}`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search titles and topics" className={`${field} pl-9`} />
        </div>
      )}
      {!shown.length && <Empty>{mine.length ? 'Nothing matches that search.' : `No ${words.title.toLowerCase()} yet.`}</Empty>}
      <ul className="divide-y divide-ink-line border-y border-ink-line">
        {shown.map((i, n) => (
          <li key={i.id} {...(ordered ? drag.row(n) : {})} className={`flex items-center gap-3 py-3 ${drag.look(n)}`}>
            {ordered && <span {...drag.handle(n)} title="Drag to reorder" className="shrink-0 p-1 cursor-grab active:cursor-grabbing text-ink-muted hover:text-ink-text"><GripVertical size={18} /></span>}
            <button type="button" onClick={() => setOpenId(i.id)} className="flex flex-1 min-w-0 items-center gap-4 text-left rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight group">
              {i.thumbnailUrl ? <img src={i.thumbnailUrl} alt="" loading="lazy" className="w-20 h-14 shrink-0 object-cover rounded" /> : <span className="w-20 h-14 shrink-0 rounded bg-ink-raised" />}
              <span className="min-w-0">
                <span className="block font-semibold truncate group-hover:text-midnight">{i.title || 'Untitled'}</span>
                <span className="flex flex-wrap gap-x-4 mt-1 text-xs text-ink-muted"><StatusTag item={i} /> {i.date}{problemsIn(i).length > 0 && <span className="text-warn">{problemsIn(i).join(', ')}</span>}</span>
              </span>
            </button>
            {ordered && <div className="shrink-0">
              <IconButton label={`Move ${i.title} up`} disabled={mine[0] === i} onClick={() => moveItem(i, -1)}><ArrowUp size={15} /></IconButton>
              <IconButton label={`Move ${i.title} down`} disabled={mine[mine.length - 1] === i} onClick={() => moveItem(i, 1)}><ArrowDown size={15} /></IconButton>
            </div>}
          </li>
        ))}
      </ul>
    </>
  );
};
