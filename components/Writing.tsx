import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Project } from '../types';
import { summaryOf } from '../shared/content-rules.mjs';
import { accentOf, publishedArticles, readingMinutes, topicsOf } from './content';
import { cardLink } from './cardLink';
import { useData } from './DataContext';
import { SectionTitle } from './Layout';
import { BackButton, Overlay } from './Overlay';

type Open = (article: Project) => void;
const colour = (accent: string) => ({ '--accent': accent } as React.CSSProperties);
const Facts: React.FC<{ article: Project }> = ({ article }) => (
  <span className="flex flex-wrap gap-x-5 text-[0.95rem]">{article.date && <time>{article.date}</time>}<span>{readingMinutes(article)} min read</span></span>
);

// The newest article: a block of its colour next to its picture.
export const LeadArticle: React.FC<{ article: Project; onOpen: Open }> = ({ article, onOpen }) => {
  const { items } = useData();
  return (
    <a {...cardLink(article, onOpen)} style={colour(accentOf(article, items))} className="group grid lg:grid-cols-[1.15fr_1fr] rounded-2xl overflow-hidden bg-[var(--accent)] text-black focus:outline-none focus-visible:ring-4 focus-visible:ring-white">
      <span className="order-2 lg:order-1 flex flex-col justify-between gap-10 p-7 md:p-12">
        <span>
          <span className="block font-display font-extrabold tracking-[-0.03em] text-[clamp(2rem,4.4vw,4rem)] leading-[1]">{article.title}</span>
          <span className="block font-serif text-xl leading-snug mt-6 text-black/80 line-clamp-4">{summaryOf(article)}</span>
        </span>
        <span className="flex items-end justify-between gap-6 font-medium">
          <Facts article={article} />
          <span className="shrink-0 w-14 h-14 rounded-full bg-black text-[var(--accent)] grid place-items-center transition-transform duration-300 group-hover:rotate-45 motion-reduce:transform-none"><ArrowUpRight size={26} /></span>
        </span>
      </span>
      <span className="order-1 lg:order-2 relative min-h-[15rem] md:min-h-[22rem] lg:min-h-[34rem] overflow-hidden bg-black/20">
        {article.thumbnailUrl && <img src={article.thumbnailUrl} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transform-none" />}
      </span>
    </a>
  );
};

// Every other article: hovering floods the row with its colour.
export const ArticleRow: React.FC<{ article: Project; onOpen: Open }> = ({ article, onOpen }) => {
  const { items } = useData();
  return (
    <a {...cardLink(article, onOpen)} style={colour(accentOf(article, items))} className="group relative isolate grid grid-cols-[5.5rem_1fr] sm:grid-cols-[13rem_1fr_auto] gap-5 md:gap-10 items-center py-6 md:py-7 border-t border-white/15 last:border-b text-white transition-colors duration-300 hover:text-black focus-visible:text-black focus:outline-none">
      <span aria-hidden="true" className="absolute inset-y-0 -inset-x-4 md:-inset-x-6 -z-10 rounded-xl bg-[var(--accent)] origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
      <span className="relative block aspect-square sm:aspect-[3/2] rounded-lg overflow-hidden bg-[var(--accent)]">
        {article.thumbnailUrl && <img src={article.thumbnailUrl} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />}
      </span>
      <span className="min-w-0">
        <span className="block font-display font-bold tracking-tight text-balance text-xl md:text-[2rem] leading-[1.1]">{article.title}</span>
        <span className="hidden md:line-clamp-2 font-serif text-lg leading-snug mt-3 opacity-75">{summaryOf(article)}</span>
        <span className="block mt-3 text-[var(--accent)] transition-colors group-hover:text-black group-focus-visible:text-black"><Facts article={article} /></span>
      </span>
      <ArrowUpRight size={34} className="hidden sm:block text-[var(--accent)] transition-all duration-300 group-hover:text-black group-hover:rotate-45 group-focus-visible:text-black motion-reduce:transform-none" />
    </a>
  );
};

export const WritingSection: React.FC<{ onOpen: Open; onAll: () => void }> = ({ onOpen, onAll }) => {
  const { items } = useData();
  const articles = publishedArticles(items);
  if (!articles.length) return null;
  const rest = articles.slice(1, 4);
  return (
    <section id="writing" className="py-24 md:py-32 bg-black">
      <div className="w-[90%] max-w-7xl mx-auto">
        <SectionTitle title="Writing" note="Write-ups, event notes and lessons from learning to break things properly." />
        <div className="reveal-card"><LeadArticle article={articles[0]} onOpen={onOpen} /></div>
        {rest.length > 0 && <div className="mt-12">{rest.map((a) => <ArticleRow key={a.id} article={a} onOpen={onOpen} />)}</div>}
        <a href="/writing" onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); onAll(); }} className="inline-flex items-center gap-2 mt-12 rounded-lg px-6 py-3.5 font-semibold text-white ring-1 ring-white/25 hover:bg-white hover:text-black transition-colors">See all {articles.length} articles</a>
      </div>
    </section>
  );
};

export const WritingPage: React.FC<{ onOpen: Open; onBack: () => void }> = ({ onOpen, onBack }) => {
  const { items } = useData();
  const [topic, setTopic] = useState('');
  const articles = publishedArticles(items);
  const topics = topicsOf(articles).slice(0, 10);
  const shown = topic ? articles.filter((a) => a.techStack?.includes(topic)) : articles;
  return (
    <Overlay label="Writing">
      <div className="w-[90%] max-w-7xl mx-auto pt-8 pb-28">
        <BackButton label="Home" onClick={onBack} />
        <h1 className="font-display font-extrabold tracking-[-0.045em] leading-[0.85] text-white text-[clamp(4.5rem,17vw,15rem)] mt-14 -ml-[0.04em]">Writing</h1>
        {topics.length > 1 && (
          <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2 mt-12 mb-12">
            {['', ...topics].map((t) => (
              <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={`rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors ${topic === t ? 'bg-white text-black' : 'text-gray-300 ring-1 ring-white/20 hover:bg-white/10'}`}>{t || 'Everything'}</button>
            ))}
          </div>
        )}
        {shown.length > 0 && <LeadArticle key={shown[0].id} article={shown[0]} onOpen={onOpen} />}
        <div className="mt-12">{shown.slice(1).map((a) => <ArticleRow key={a.id} article={a} onOpen={onOpen} />)}</div>
        {!articles.length && <p className="text-gray-400 mt-10">The first article is on its way.</p>}
      </div>
    </Overlay>
  );
};
