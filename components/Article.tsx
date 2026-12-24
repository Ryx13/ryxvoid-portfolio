import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Link2, Linkedin } from 'lucide-react';
import { Project } from '../types';
import { itemPath } from '../shared/item-path.mjs';
import { summaryOf } from '../shared/content-rules.mjs';
import { accentOf, authorOf, publishedArticles, readingMinutes } from './content';
import { useData } from './DataContext';
import { BackButton, Lightbox, Overlay } from './Overlay';
import { Blocks, headingId } from './RichText';
import { ArticleRow } from './Writing';

export const Article: React.FC<{ article: Project; onBack: () => void; onOpen: (p: Project) => void }> = ({ article, onBack, onOpen }) => {
  const { items, about } = useData();
  const [image, setImage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [current, setCurrent] = useState(-1);
  const page = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLElement>(null);

  const accent = accentOf(article, items);
  const summary = summaryOf(article);
  const written = Boolean(article.description) && summary === article.description;
  const parts = useMemo(() => (article.contentBlocks || []).flatMap((b, i) => (b.type === 'header' && b.value ? [{ i, title: b.value }] : [])), [article]);
  const next = publishedArticles(items).filter((a) => a.id !== article.id)
    .sort((a, b) => shared(b, article) - shared(a, article)).slice(0, 2);
  const link = location.origin + itemPath(article);

  const onScroll = useCallback(() => {
    const el = page.current;
    if (!el || !body.current || !bar.current) return;
    const start = body.current.offsetTop - el.clientHeight * 0.5;
    const end = body.current.offsetTop + body.current.offsetHeight - el.clientHeight;
    bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, (el.scrollTop - start) / Math.max(1, end - start)))})`;
    let at = -1;
    for (const p of parts) if ((document.getElementById(headingId(p.i))?.getBoundingClientRect().top ?? 1e9) < 160) at = p.i;
    setCurrent(at);
  }, [parts]);
  useEffect(() => { onScroll(); }, [onScroll]);

  const goTo = (i: number) => document.getElementById(headingId(i))?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const copy = () => navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); });

  const contents = (
    <ol className="space-y-1">
      {parts.map((p) => (
        <li key={p.i}>
          <button type="button" onClick={() => goTo(p.i)} aria-current={current === p.i ? 'true' : undefined} className={`text-left py-1.5 pl-4 border-l-2 leading-snug transition-colors ${current === p.i ? 'border-[var(--accent)] text-white' : 'border-white/10 text-gray-400 hover:text-white'}`}>{p.title}</button>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      {image && <Lightbox url={image} onClose={() => setImage(null)} />}
      <Overlay ref={page} label={article.title} onScroll={onScroll} style={{ '--accent': accent } as React.CSSProperties}>
        <div className="sticky top-0 z-20 h-0"><div ref={bar} className="h-1 origin-left bg-white" style={{ transform: 'scaleX(0)' }} /></div>

        {/* The article's colour fills the top; its picture hangs over the edge */}
        <header className="bg-[var(--accent)] text-black pt-8 pb-40 md:pb-64">
          <div className="w-[90%] max-w-6xl mx-auto">
            <BackButton label="Back" onClick={onBack} className="text-black/70 hover:text-black" />
            <h1 className="font-display font-extrabold tracking-[-0.03em] text-balance break-words mt-14 md:mt-20 text-[clamp(2.25rem,6.2vw,5.5rem)] leading-[0.98]">{article.title}</h1>
            {written && <p className="font-serif text-xl md:text-2xl leading-snug mt-7 max-w-[52ch] text-black/80">{summary}</p>}
            <p className="mt-8 font-medium text-black/80 flex flex-wrap gap-x-6 gap-y-1">
              <span className="font-bold text-black">{authorOf(article, about.title)}</span>
              {article.date && <time>{article.date}</time>}
              <span>{readingMinutes(article)} min read</span>
            </p>
          </div>
        </header>
        <div className="w-[90%] max-w-6xl mx-auto -mt-28 md:-mt-52">
          {article.thumbnailUrl
            ? <button type="button" aria-label="Enlarge cover image" onClick={() => setImage(article.thumbnailUrl)} className="block w-full aspect-[4/3] md:aspect-[2/1] rounded-2xl overflow-hidden cursor-zoom-in bg-[#15121c]"><img src={article.thumbnailUrl} alt="" className="w-full h-full object-cover" /></button>
            : <div className="h-28 md:h-52" />}
        </div>

        <div className="w-[90%] max-w-6xl mx-auto mt-16 md:mt-24 xl:grid xl:grid-cols-[13rem_minmax(0,42rem)_1fr] xl:gap-16">
          <aside className="hidden xl:block">{parts.length > 2 && <nav aria-label="In this article" className="sticky top-16 text-[0.95rem]">{contents}</nav>}</aside>
          <div className="max-w-[42rem] mx-auto xl:mx-0 w-full min-w-0">
            {parts.length > 2 && (
              <details className="xl:hidden mb-12 rounded-xl bg-white/5 px-5 py-4 group">
                <summary className="cursor-pointer font-semibold text-white">In this article</summary>
                <nav aria-label="In this article" className="mt-4">{contents}</nav>
              </details>
            )}
            <article ref={body} className="space-y-8"><Blocks reading blocks={article.contentBlocks} onImage={setImage} /></article>

            <footer className="mt-20 pt-8 border-t border-white/15">
              {!!article.techStack?.length && <p className="text-gray-400">Filed under {article.techStack.join(', ')}</p>}
              <div className="flex flex-wrap gap-3 mt-6">
                <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-lg px-5 py-3 font-semibold bg-[var(--accent)] text-black hover:brightness-110">{copied ? <Check size={18} /> : <Link2 size={18} />} {copied ? 'Link copied' : 'Copy link'}</button>
                <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg px-5 py-3 font-semibold text-white ring-1 ring-white/20 hover:bg-white/10"><Linkedin size={18} /> Share on LinkedIn</a>
              </div>
            </footer>
          </div>
        </div>

        {next.length > 0 && (
          <section className="w-[90%] max-w-6xl mx-auto mt-28">
            <h2 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight text-white mb-8">Read next</h2>
            {next.map((a) => <ArticleRow key={a.id} article={a} onOpen={onOpen} />)}
          </section>
        )}
        <div className="h-28" />
      </Overlay>
    </>
  );
};

const shared = (a: Project, b: Project) => (a.techStack || []).filter((t) => b.techStack?.includes(t)).length;
