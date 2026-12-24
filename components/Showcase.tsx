import React, { useState } from 'react';
import { ArrowUpRight, Check, Github, Globe } from 'lucide-react';
import { Project } from '../types';
import { summaryOf } from '../shared/content-rules.mjs';
import { Article } from './Article';
import { cardLink } from './cardLink';
import { dateOf, highlightsOf } from './content';
import { useData } from './DataContext';
import { SectionTitle } from './Layout';
import { BackButton, Lightbox, Overlay } from './Overlay';
import { Replay } from './Replay';
import { Blocks } from './RichText';
import { RVR_CAPTION, RVR_REPO, RVR_REPORT, RVR_SCRIPT } from './rvrReplay';

type Open = (project: Project) => void;
const violet = { '--accent': '#a98bff' } as React.CSSProperties;

export const Showcase: React.FC<{ onProjectSelect: Open }> = ({ onProjectSelect }) => {
  const { projects } = useData();
  const [all, setAll] = useState(false);
  const [first, ...rest] = projects;
  const shown = all ? rest : rest.slice(0, 4);
  return (
    <section id="showcase" className="py-24 md:py-32 bg-black">
      <div className="w-[90%] max-w-7xl mx-auto">
        <SectionTitle title="Projects" note="Tools and applications I built, and what I learned from each." />
        {first && (
          <a {...cardLink(first, onProjectSelect)} className="group grid lg:grid-cols-[1.35fr_1fr] rounded-2xl overflow-hidden bg-[#15121c] ring-1 ring-white/10 hover:ring-midnight transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight reveal-card">
            <span className="relative min-h-[15rem] lg:min-h-[30rem] overflow-hidden bg-black">
              {first.thumbnailUrl && <img src={first.thumbnailUrl} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-left-top transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transform-none" />}
            </span>
            <span className="flex flex-col justify-between gap-10 p-7 md:p-10">
              <span>
                <span className="block font-display font-extrabold text-3xl md:text-5xl tracking-[-0.02em] leading-[1.02] text-white text-balance">{first.title}</span>
                <span className="block mt-5 text-lg leading-relaxed text-gray-300">{summaryOf(first)}</span>
              </span>
              <span className="flex items-end justify-between gap-6">
                <span className="text-gray-400">{first.techStack.slice(0, 5).join(', ')}</span>
                <span className="shrink-0 w-14 h-14 rounded-full bg-midnight text-white grid place-items-center transition-transform duration-300 group-hover:rotate-45 motion-reduce:transform-none"><ArrowUpRight size={26} /></span>
              </span>
            </span>
          </a>
        )}
        {shown.length > 0 && (
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 mt-12">
            {shown.map((p) => (
              <a key={p.id} {...cardLink(p, onProjectSelect)} className="group block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight">
                <span className="block aspect-[16/9] rounded-2xl overflow-hidden bg-[#15121c]">
                  {p.thumbnailUrl && <img src={p.thumbnailUrl} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transform-none" />}
                </span>
                <span className="block font-display font-bold text-2xl md:text-3xl tracking-tight text-white mt-6 group-hover:text-[#a98bff] transition-colors">{p.title}</span>
                <span className="block mt-3 text-gray-300 leading-relaxed line-clamp-3">{summaryOf(p)}</span>
                <span className="block mt-3 text-gray-400">{p.techStack.slice(0, 5).join(', ')}</span>
              </a>
            ))}
          </div>
        )}
        {rest.length > 4 && <button type="button" onClick={() => setAll(!all)} className="mt-12 rounded-lg px-6 py-3.5 font-semibold text-white ring-1 ring-white/25 hover:bg-white hover:text-black transition-colors">{all ? 'Show fewer' : `See all ${projects.length} projects`}</button>}
      </div>
    </section>
  );
};

export const Certificates: React.FC<{ onSelect: Open }> = ({ onSelect }) => {
  const { certificates } = useData();
  if (!certificates.length) return null;
  return (
    <section id="certificates" className="py-24 md:py-32 bg-black">
      <div className="w-[90%] max-w-7xl mx-auto">
        <SectionTitle title="Certificates" note="Exams and programmes I've completed." />
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {certificates.map((c) => (
            <a key={c.id} {...cardLink(c, onSelect)} className="group block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight">
              <span className="block aspect-[4/3] rounded-xl overflow-hidden bg-[#15121c] ring-1 ring-white/10 group-hover:ring-midnight transition-shadow">
                {c.thumbnailUrl && <img src={c.thumbnailUrl} alt="" loading="lazy" className="w-full h-full object-contain p-3" />}
              </span>
              <span className="block font-display font-bold text-xl tracking-tight text-white mt-5 leading-snug group-hover:text-[#a98bff] transition-colors">{c.title}</span>
              <span className="block text-gray-400 mt-1.5">{[c.role, dateOf(c)].filter(Boolean).join(', ')}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

const TOP_FEATURES = 5;

const ProjectPage: React.FC<{ project: Project; onBack: () => void }> = ({ project, onBack }) => {
  const [image, setImage] = useState<string | null>(null);
  const [allFeatures, setAllFeatures] = useState(false);
  const highlights = highlightsOf(project);
  const features = (project.keyFeatures || []).filter(Boolean);
  const hasReplay = project.contentBlocks?.some((b) => b.type === 'replay');
  const button = 'inline-flex items-center gap-2 rounded-lg px-5 py-3 font-semibold transition-colors';
  return (
    <>
      {image && <Lightbox url={image} onClose={() => setImage(null)} />}
      <Overlay label={project.title} style={violet}>
        <div className="w-[90%] max-w-6xl mx-auto pt-8 pb-28">
          <BackButton label="Back" onClick={onBack} />
          <h1 className="font-display font-extrabold tracking-[-0.03em] text-white text-balance break-words mt-14 text-[clamp(2.25rem,6vw,5.25rem)] leading-[0.98]">{project.title}</h1>
          <p className="mt-6 text-lg text-gray-400">{[project.role, project.date].filter(Boolean).join(', ')}</p>
          {(project.link || project.githubLink) && (
            <div className="flex flex-wrap gap-3 mt-8">
              {project.link && <a href={project.link} target="_blank" rel="noopener noreferrer" className={`${button} bg-midnight text-white hover:bg-[#7c4af0]`}><Globe size={18} /> Open the live site</a>}
              {project.githubLink && <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className={`${button} bg-white text-black hover:bg-gray-200`}><Github size={18} /> Source code</a>}
            </div>
          )}

          {highlights.length > 0 && (
            <dl className="grid md:grid-cols-3 gap-8 md:gap-12 mt-16 py-10 border-y border-white/15">
              {highlights.map((h) => (
                <div key={h.label}>
                  <dt className="font-display font-bold text-xl text-[var(--accent)]">{h.label}</dt>
                  <dd className="mt-3 text-lg leading-relaxed text-gray-200">{h.text}</dd>
                </div>
              ))}
            </dl>
          )}

          {!hasReplay && RVR_REPO.test(project.githubLink || '')
            ? (
              <>
                <div className="mt-16"><Replay script={RVR_SCRIPT} caption={RVR_CAPTION} /></div>
                <figure className="mt-16">
                  <h2 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-white mb-6">The report it writes</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                    {RVR_REPORT.map((page) => (
                      <button key={page.url} type="button" aria-label={`Enlarge: ${page.label}`} onClick={() => setImage(page.url)} className="block rounded-lg overflow-hidden bg-white cursor-zoom-in ring-1 ring-white/10 hover:ring-2 hover:ring-midnight focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight"><img src={page.url} alt={page.label} loading="lazy" className="w-full h-auto" /></button>
                    ))}
                  </div>
                  <figcaption className="mt-3 text-sm text-gray-400">Three of 20 pages from a sample PDF report, made by RVR v2 from its own demo data.</figcaption>
                </figure>
              </>
            )
            : project.thumbnailUrl && <button type="button" aria-label="Enlarge image" onClick={() => setImage(project.thumbnailUrl)} className="block w-full mt-16 rounded-2xl overflow-hidden cursor-zoom-in"><img src={project.thumbnailUrl} alt="" className="w-full max-h-[34rem] object-cover" /></button>}

          <div className="grid lg:grid-cols-[minmax(0,1fr)_19rem] gap-16 mt-20">
            <div className="space-y-6 min-w-0 max-w-3xl"><Blocks blocks={project.contentBlocks} onImage={setImage} /></div>
            <aside className="space-y-12 lg:order-none order-first">
              {features.length > 0 && (
                <section>
                  <h2 className="font-display font-bold text-xl text-white mb-5">Key features</h2>
                  <ul className="space-y-4">
                    {(allFeatures ? features : features.slice(0, TOP_FEATURES)).map((f, i) => <li key={i} className="flex gap-3 text-gray-300 leading-snug"><Check size={18} className="text-[var(--accent)] shrink-0 mt-0.5" />{f}</li>)}
                  </ul>
                  {features.length > TOP_FEATURES && <button type="button" onClick={() => setAllFeatures(!allFeatures)} className="mt-5 font-medium text-[var(--accent)] hover:text-white">{allFeatures ? 'Show fewer' : `Show all ${features.length}`}</button>}
                </section>
              )}
              {project.techStack.length > 0 && (
                <section>
                  <h2 className="font-display font-bold text-xl text-white mb-4">Built with</h2>
                  <p className="text-gray-300 leading-relaxed">{project.techStack.join(', ')}</p>
                </section>
              )}
            </aside>
          </div>
        </div>
      </Overlay>
    </>
  );
};

const CertificatePage: React.FC<{ item: Project; onBack: () => void }> = ({ item, onBack }) => {
  const [image, setImage] = useState<string | null>(null);
  return (
    <>
      {image && <Lightbox url={image} onClose={() => setImage(null)} />}
      <Overlay label={item.title} style={violet}>
        <div className="w-[90%] max-w-4xl mx-auto pt-8 pb-28">
          <BackButton label="Back" onClick={onBack} />
          <h1 className="font-display font-extrabold tracking-[-0.03em] text-white text-balance mt-14 text-[clamp(2.25rem,5vw,4rem)] leading-[1]">{item.title}</h1>
          <p className="mt-5 text-lg text-gray-400">{[item.role, dateOf(item)].filter(Boolean).join(', ')}</p>
          {item.thumbnailUrl && <button type="button" aria-label="Enlarge certificate" onClick={() => setImage(item.thumbnailUrl)} className="block w-full mt-12 rounded-2xl overflow-hidden ring-1 ring-white/10 cursor-zoom-in"><img src={item.thumbnailUrl} alt={`${item.title} certificate`} className="w-full h-auto" /></button>}
          <div className="mt-12 space-y-6"><Blocks blocks={item.contentBlocks} onImage={setImage} /></div>
          {item.techStack?.length > 0 && <p className="mt-10 text-gray-400">Covers {item.techStack.join(', ')}</p>}
        </div>
      </Overlay>
    </>
  );
};

export const ProjectDetailView: React.FC<{ project: Project; onBack: () => void; onOpen?: Open }> = ({ project, onBack, onOpen = () => {} }) =>
  project.category === 'blog' ? <Article article={project} onBack={onBack} onOpen={onOpen} />
    : project.category === 'project' ? <ProjectPage project={project} onBack={onBack} />
    : <CertificatePage item={project} onBack={onBack} />;
