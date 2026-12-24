import React, { useState } from 'react';
import { Check, Copy, Maximize } from 'lucide-react';
import { ContentBlock } from '../types';
import { Replay } from './Replay';

// **bold**, `code` and [links](https://...). Links must be http or https.
export function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*.+?\*\*|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g).map((part, i) => {
    if (/^\*\*.+\*\*$/.test(part)) return <strong key={i} className="font-semibold text-white">{part.slice(2, -2).trim()}</strong>;
    if (/^`.+`$/.test(part)) return <code key={i} className="font-mono text-[0.82em] bg-white/10 rounded px-1.5 py-0.5 text-white">{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-white underline decoration-[var(--accent)] decoration-2 underline-offset-4 hover:text-[var(--accent)]">{link[1]}</a>;
    return part;
  });
}

const CodeBlock: React.FC<{ value: string; language?: string }> = ({ value, language }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(value).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); });
  return (
    <div className="rounded-xl overflow-hidden bg-[#0e0c14] ring-1 ring-white/10 font-sans">
      <div className="flex items-center justify-between pl-5 pr-2 py-2 border-b border-white/10 text-sm text-gray-400">
        <span>{language || 'Code'}</span>
        <button type="button" onClick={copy} className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-white/10 hover:text-white">
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre tabIndex={0} className="p-5 overflow-auto max-h-[70vh] font-mono text-[13px] leading-relaxed text-gray-200">{value}</pre>
    </div>
  );
};

export const headingId = (index: number) => `part-${index}`;

// `reading` is the larger, serif setting used for articles.
export const Blocks: React.FC<{ blocks?: ContentBlock[]; reading?: boolean; onImage: (url: string) => void }> = ({ blocks = [], reading, onImage }) => {
  const text = reading ? 'font-serif text-[1.25rem] md:text-[1.375rem] leading-[1.6] text-[#d8d4e0]' : 'text-lg leading-relaxed text-gray-300';
  const firstText = blocks.findIndex((b) => b.type === 'text' && b.value.trim());
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'text': {
            const paragraphs = block.value.split(reading ? /\n+/ : /\n\s*\n/).map((p) => p.trim()).filter(Boolean);
            return (
              <div key={i} className={`space-y-6 ${text}`}>
                {paragraphs.map((p, n) => (
                  <p key={n} className={`whitespace-pre-line ${reading && i === firstText && n === 0 && /^[A-Za-z]/.test(p) && p.length > 180 ? 'drop-cap' : ''}`}>{inline(p)}</p>
                ))}
              </div>
            );
          }
          case 'header':
            return <h2 key={i} id={headingId(i)} className={`font-display font-extrabold text-white tracking-tight text-balance scroll-mt-24 ${reading ? 'text-3xl md:text-[2.5rem] leading-[1.1] pt-10' : 'text-2xl md:text-3xl pt-8'}`}>{block.value}</h2>;
          case 'list':
            return (
              <ul key={i} className={`space-y-3 ${text}`}>
                {block.items.filter((x) => x.trim()).map((item, n) => (
                  <li key={n} className="relative pl-8 before:absolute before:left-0 before:top-[0.68em] before:h-[3px] before:w-4 before:bg-[var(--accent)]">{inline(item)}</li>
                ))}
              </ul>
            );
          case 'quote':
            return (
              <blockquote key={i} className="py-6 lg:-mx-12">
                <p className="font-display font-bold text-3xl md:text-[2.75rem] leading-[1.12] tracking-tight text-[var(--accent)] text-balance">{block.value}</p>
                {block.caption && <cite className="block not-italic mt-4 text-gray-400">{block.caption}</cite>}
              </blockquote>
            );
          case 'note':
            return <aside key={i} className="rounded-xl bg-[var(--accent)] text-black px-6 py-5 text-lg leading-relaxed font-medium whitespace-pre-line [&_*]:!text-black [&_code]:!bg-black/10">{inline(block.value)}</aside>;
          case 'replay':
            return <Replay key={i} script={block.value} caption={block.caption} />;
          case 'code':
            return <CodeBlock key={i} value={block.value} language={block.language} />;
          case 'image':
            return !block.value ? null : (
              <figure key={i} className={reading ? 'lg:-mx-12' : ''}>
                <button type="button" onClick={() => onImage(block.value)} aria-label={`Enlarge image${block.caption ? `: ${block.caption}` : ''}`} className="group relative block w-full rounded-xl overflow-hidden bg-white/5 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                  <img src={block.value} alt={block.caption || ''} loading="lazy" className="w-full h-auto" />
                  <span className="absolute right-4 bottom-4 p-2 rounded-lg bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity"><Maximize size={18} /></span>
                </button>
                {block.caption && <figcaption className="mt-3 text-sm text-gray-400">{block.caption}</figcaption>}
              </figure>
            );
        }
      })}
    </>
  );
};
