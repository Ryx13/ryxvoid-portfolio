
import React, { useState, useEffect, useRef, useLayoutEffect, useMemo } from 'react';
import { Project, ContentBlock } from '../types';
import { CipherTitle } from './Layout';
import { useData } from './DataContext';
import { itemPath } from '../shared/item-path.mjs';
import { 
  Code, ExternalLink, Globe, Layout, ArrowLeft, ArrowRight, Github, Layers, Star, Box, Cpu, FileText, Award, Smartphone, Server, Database, ChevronLeft, CheckCircle, Terminal, ChevronDown, ChevronUp, Calendar, Image as ImageIcon, BookOpen, User as UserIcon, X, Maximize, Copy, List
} from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface ShowcaseProps {
    onProjectSelect: (project: Project) => void;
}

const getTechIcon = (tech: string) => {
  const t = tech.toLowerCase();
  if (t.includes('react')) return <Code className="text-[#61DAFB]" size={14} />;
  if (t.includes('vue') || t.includes('nuxt')) return <Code className="text-[#4FC08D]" size={14} />;
  if (t.includes('angular')) return <Code className="text-[#DD0031]" size={14} />;
  if (t.includes('python')) return <Terminal className="text-[#3776AB]" size={14} />;
  if (t.includes('js') || t.includes('javascript')) return <FileText className="text-[#F7DF1E]" size={14} />;
  if (t.includes('ts') || t.includes('typescript')) return <FileText className="text-[#3178C6]" size={14} />;
  if (t.includes('css') || t.includes('tailwind') || t.includes('sass')) return <Layout className="text-[#38B2AC]" size={14} />;
  if (t.includes('html')) return <Globe className="text-[#E34F26]" size={14} />;
  if (t.includes('firebase') || t.includes('mongo') || t.includes('sql') || t.includes('postgres') || t.includes('redis')) return <Database className="text-[#FFA611]" size={14} />;
  if (t.includes('node') || t.includes('express')) return <Server className="text-[#339933]" size={14} />;
  if (t.includes('flutter') || t.includes('dart')) return <Smartphone className="text-[#02569B]" size={14} />;
  if (t.includes('go')) return <Cpu className="text-[#00ADD8]" size={14} />;
  if (t.includes('aws') || t.includes('docker')) return <Box className="text-[#FF9900]" size={14} />;
  if (t.includes('openai') || t.includes('ai')) return <Cpu className="text-purple-400" size={14} />;
  return <Box className="text-gray-400" size={14} />;
};

export const Showcase: React.FC<ShowcaseProps> = ({ onProjectSelect }) => {
  const [activeTab, setActiveTab] = useState<'project' | 'certificate' | 'blog'>('project');
  const [showAll, setShowAll] = useState(false);
  const { projects, certificates, blogs } = useData();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShowAll(false);
  }, [activeTab]);

  useLayoutEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
        gsap.killTweensOf(".showcase-anim-item");
        const items = containerRef.current?.querySelectorAll(".showcase-anim-item");
        if (items && items.length > 0) {
            gsap.fromTo(items, 
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "power2.out", clearProps: "all" }
            );
        }
    }, containerRef);
    return () => ctx.revert();
  }, [activeTab, showAll]);

  const config = useMemo(() => {
    const borderClass = ""; 
    
    if (activeTab === 'blog') return { limit: 2, items: blogs, total: blogs.length, gridClass: `grid-cols-1 md:grid-cols-2 gap-8 ${borderClass}` };
    if (activeTab === 'certificate') return { limit: 3, items: certificates, total: certificates.length, gridClass: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${borderClass}` };
    return { limit: 3, items: projects, total: projects.length, gridClass: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${borderClass}` };
  }, [activeTab, projects, certificates, blogs]);

  const displayedItems = showAll ? config.items : config.items.slice(0, config.limit);
  const hasMore = config.total > config.limit;

  const getButtonText = () => {
      if (showAll) return 'Collapse';
      if (activeTab === 'project') return 'View All Projects';
      if (activeTab === 'certificate') return 'View All Certificates';
      if (activeTab === 'blog') return 'View All Articles';
      return 'View All';
  };

  return (
    <section id="showcase" className="min-h-screen py-32 relative flex flex-col justify-center bg-black">
      <div className="w-[90%] max-w-[1440px] mx-auto">
        
        {/* HEADER */}
        <div className="mb-16 reveal-text flex flex-col items-center text-center">
          <CipherTitle text="My Projects" className="text-5xl md:text-7xl font-black text-white mb-16 tracking-tighter" />
          
          <div className="flex w-full max-w-4xl mx-auto bg-white/5 border border-white/10 p-1 rounded-lg backdrop-blur-sm shadow-xl">
              <TabButton 
                active={activeTab === 'project'} 
                onClick={() => setActiveTab('project')} 
                label="Projects" 
                icon={<Code size={20} />}
              />
              <TabButton 
                active={activeTab === 'certificate'} 
                onClick={() => setActiveTab('certificate')} 
                label="Certificates" 
                icon={<Award size={20} />}
              />
              <TabButton 
                active={activeTab === 'blog'} 
                onClick={() => setActiveTab('blog')} 
                label="Articles" 
                icon={<BookOpen size={20} />}
              />
          </div>
        </div>

        {/* CONTENT GRID */}
        <div ref={containerRef} className="min-h-[400px]">
          <div className={`grid ${config.gridClass}`}>
              {displayedItems.map((item, index) => (
                  <div key={item.id} className="showcase-anim-item">
                      {item.category === 'blog' ? (
                          <MagazineBlogCard item={item} onClick={() => onProjectSelect(item)} />
                      ) : (
                          <RetroProjectCard item={item} index={index} onClick={() => onProjectSelect(item)} />
                      )}
                  </div>
              ))}
          </div>
        </div>

        {hasMore && (
            <div className="mt-16 flex justify-center reveal-card">
                <button 
                    onClick={() => {
                        setShowAll(!showAll);
                        if(showAll) {
                            const el = document.getElementById('showcase');
                            if(el) window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
                        }
                    }}
                    className="group relative px-8 py-3 bg-white text-black rounded-lg font-bold flex items-center gap-2 hover:bg-gray-200 transition-all duration-300 shadow-lg shadow-white/10"
                >
                    <span className="uppercase tracking-widest text-xs">
                        {getButtonText()}
                    </span>
                    {showAll ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
            </div>
        )}
      </div>
    </section>
  );
};

// Lightbox Component
const Lightbox: React.FC<{ url: string; onClose: () => void }> = ({ url, onClose }) => {
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => { if(e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4" onClick={onClose}>
            <button onClick={onClose} className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors">
                <X size={32} />
            </button>
            <div className="max-w-7xl max-h-[90vh] relative" onClick={(e) => e.stopPropagation()}>
                <img src={url} alt="Full view" className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl border border-white/10" />
            </div>
        </div>
    );
};

export const ProjectDetailView: React.FC<{ project: Project; onBack: () => void }> = ({ project, onBack }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // ROBUST SCROLL LOCKING AND RESTORATION
  useEffect(() => { 
      const scrollY = window.scrollY;
      const originalStyle = {
        overflow: document.body.style.overflow,
        position: document.body.style.position,
        top: document.body.style.top,
        width: document.body.style.width,
        height: document.body.style.height,
      };
      
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%'; 
      document.body.style.height = '100%';

      return () => { 
          document.body.style.overflow = originalStyle.overflow;
          document.body.style.position = originalStyle.position;
          document.body.style.top = originalStyle.top;
          document.body.style.width = originalStyle.width;
          document.body.style.height = originalStyle.height;
          window.scrollTo(0, scrollY);
      }; 
  }, []);

  useLayoutEffect(() => { 
      const ctx = gsap.context(() => { 
          if (containerRef.current) 
              gsap.fromTo(containerRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }); 
      }); 
      return () => ctx.revert(); 
  }, []);

  const handleExit = () => { 
      if (containerRef.current) {
          gsap.to(containerRef.current, { opacity: 0, y: 20, duration: 0.3, onComplete: onBack }); 
      } else {
          onBack(); 
      }
  };

  // Helper to process text (bold and newlines)
  const formatText = (text: string) => {
      const parts = text.split(/(\*\*.*?\*\*)/g);
      return parts.map((part, index) => {
          if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={index} className="text-white font-bold">{part.slice(2, -2)}</strong>;
          }
          return part;
      });
  };

  const renderContentBlocks = (blocks?: ContentBlock[], type: 'blog' | 'project' = 'blog') => {
    if (!blocks || blocks.length === 0) return <p className="text-gray-400 italic">No content provided.</p>;
    return blocks.map((block, idx) => {
        
        // --- TEXT BLOCK ---
        if (block.type === 'text') {
            return ( 
                <div key={idx} className={`mb-8 ${type === 'blog' ? '' : 'max-w-3xl'}`}>
                    <p className={`text-gray-300 leading-relaxed whitespace-pre-line ${type === 'blog' ? 'text-lg' : 'text-lg'}`}>
                        {formatText(block.value)}
                    </p>
                </div> 
            );
        } 
        
        // --- HEADER BLOCK ---
        else if (block.type === 'header') {
             return (
                 <div key={idx} className={`mb-6 mt-10 ${type === 'blog' ? 'w-full' : 'max-w-3xl'}`}>
                     <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight border-l-4 border-purple-500 pl-4">
                         {block.value}
                     </h2>
                 </div>
             );
        }

        // --- CODE BLOCK ---
        else if (block.type === 'code') {
            return (
                <div key={idx} className={`mb-8 w-full ${type === 'blog' ? '' : 'max-w-3xl'}`}>
                    <div className="bg-[#121212] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
                        {/* Terminal Header */}
                        <div className="flex items-center justify-between px-4 py-2 bg-[#1a1a1a] border-b border-white/5">
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                                <div className="w-3 h-3 rounded-full bg-green-500/50" />
                            </div>
                            <span className="text-xs font-mono text-gray-500 uppercase">{block.language || 'TERMINAL'}</span>
                            <button type="button" aria-label="Copy code" onClick={() => navigator.clipboard?.writeText(block.value)} className="p-1 text-gray-500 hover:text-white"><Copy size={14} /></button>
                        </div>
                        {/* Code Body */}
                        <div className="p-4 overflow-x-auto">
                            <pre className="font-mono text-sm text-gray-300 leading-relaxed">
                                {block.value}
                            </pre>
                        </div>
                    </div>
                </div>
            );
        }

        // --- LIST BLOCK ---
        else if (block.type === 'list') {
            return (
                <div key={idx} className={`mb-8 w-full ${type === 'blog' ? '' : 'max-w-3xl'}`}>
                    <ul className="list-disc list-outside pl-6 space-y-2 text-gray-300 text-lg leading-relaxed marker:text-purple-500">
                        {block.items?.map((item, i) => (
                            <li key={i}>{formatText(item)}</li>
                        ))}
                    </ul>
                </div>
            );
        }

        // --- IMAGE BLOCK ---
        else if (!block.value) return null;
        else {
            return ( 
                <div key={idx} className={`mb-12 ${type === 'blog' ? 'w-full' : 'w-full'}`}>
                    <div 
                        className={`overflow-hidden rounded-2xl border border-white/10 group relative cursor-zoom-in ${type === 'project' ? 'bg-[#1a1a1a] p-1' : ''}`}
                        onClick={() => setLightboxUrl(block.value)}
                    >
                        {type === 'project' && (<div className="flex items-center gap-1.5 px-3 py-2 bg-white/5 border-b border-white/5"><div className="w-2.5 h-2.5 rounded-full bg-red-500/50" /><div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" /><div className="w-2.5 h-2.5 rounded-full bg-green-500/50" /></div>)}
                        
                        <div className="relative overflow-hidden">
                            <img src={block.value} alt={block.caption || 'Content'} className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105" />
                            {/* Hover overlay hint */}
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Maximize className="text-white drop-shadow-md" size={32} />
                            </div>
                        </div>
                    </div>
                    {block.caption && (<p className="text-center text-sm text-gray-500 mt-3 font-mono italic">// {block.caption}</p>)}
                </div> 
            );
        }
    });
  };

  if (project.category === 'blog') {
    const blogCategory = project.techStack?.[0]?.toUpperCase() || 'INSIGHTS'; 
    const readTime = project.readTime || '5 min read'; 
    return (
        <>
            {lightboxUrl && <Lightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}
            <div ref={containerRef} className="fixed inset-0 z-[100] bg-black overflow-y-auto">
                <div className="w-full min-h-screen pt-24 pb-32">
                    <div className="w-[90%] max-w-[1200px] mx-auto">
                        <button onClick={handleExit} className="mb-12 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"><ArrowLeft size={20} /> Back to Showcase</button>
                        
                        {/* Blog Header */}
                        <header className="mb-16 text-center max-w-4xl mx-auto">
                            <div className="inline-block px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">
                                {blogCategory} • {project.date}
                            </div>
                            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white mb-6 tracking-tighter leading-[1.05] text-balance break-words">{project.title}</h1>
                            <p className="text-lg text-gray-400 font-medium flex items-center justify-center gap-2">
                                <UserIcon size={16} className="text-gray-500" /> By {project.role} &bull; <BookOpen size={16} className="text-gray-500"/> {readTime}
                            </p>
                        </header>

                        {/* Hero Image */}
                        <div className="w-full h-[50vh] md:h-[60vh] rounded-3xl overflow-hidden mb-20 border border-white/10 shadow-2xl relative cursor-zoom-in group" onClick={() => setLightboxUrl(project.thumbnailUrl)}>
                            <img src={project.thumbnailUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={project.title} />
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                                <Maximize className="text-white drop-shadow-md" size={48} />
                            </div>
                        </div>

                        {/* Article Body - Single Column Layout */}
                        <article className="font-sans max-w-4xl mx-auto space-y-8">
                            {renderContentBlocks(project.contentBlocks, 'blog')}
                        </article>
                    </div>
                </div>
            </div>
        </>
    );
  }

  if (project.category === 'project') {
    return (
        <>
            {lightboxUrl && <Lightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}
            <div ref={containerRef} className="fixed inset-0 z-[100] bg-black overflow-y-auto">
                <div className="w-full min-h-screen pt-24 pb-32">
                    <div className="w-[90%] max-w-[1440px] mx-auto">
                        <div className="flex flex-col lg:flex-row gap-16">
                            <div className="flex-1">
                                <button onClick={handleExit} className="mb-12 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"><ArrowLeft size={20} /> Back to Showcase</button>
                                <div className="mb-16">
                                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white mb-6 tracking-tighter text-balance break-words">{project.title}</h1>
                                    <p className="text-2xl text-midnight font-bold mb-10 tracking-tight">{project.role}</p>
                                </div>
                                <div className="space-y-4">{renderContentBlocks(project.contentBlocks, 'project')}</div>
                            </div>
                            <aside className="lg:w-96 shrink-0">
                                <div className="sticky top-12 space-y-8">
                                    <SpotlightCard className="bg-[#0a0a0a] border border-white/5 p-6 rounded-3xl" spotlightColor="rgba(139, 92, 246, 0.1)">
                                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Star size={20} className="text-yellow-400" /> Key Features</h3>
                                        <ul className="space-y-4">{project.keyFeatures?.map((f, i) => (<li key={i} className="flex gap-3 text-sm text-gray-400"><CheckCircle size={16} className="text-midnight shrink-0" />{f}</li>))}</ul>
                                        <div className="mt-8 space-y-3">{project.link && (<a href={project.link} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full py-3 bg-midnight text-white font-bold rounded-xl hover:bg-midnight/80 transition-all"><Globe size={18} /> Live Website</a>)}{project.githubLink && (<a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full py-3 border border-white/10 text-white font-bold rounded-xl hover:bg-white/5 transition-all"><Github size={18} /> Source Code</a>)}</div>
                                    </SpotlightCard>
                                    <SpotlightCard className="bg-[#0a0a0a] border border-white/5 p-6 rounded-3xl" spotlightColor="rgba(59, 130, 246, 0.1)">
                                        <h3 className="text-lg font-bold text-white mb-4">Tech Stack</h3>
                                        <div className="flex flex-wrap gap-2">{project.techStack.map((tech, i) => (<div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-xs font-bold text-gray-300">{getTechIcon(tech)}{tech}</div>))}</div>
                                    </SpotlightCard>
                                </div>
                            </aside>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
  }

  return (
      <>
          {lightboxUrl && <Lightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}
          <div ref={containerRef} className="fixed inset-0 z-[100] bg-black overflow-y-auto">
              <div className="w-full min-h-screen pt-24 pb-32">
                  <div className="w-[90%] max-w-4xl mx-auto">
                     <button onClick={handleExit} className="mb-12 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"><ArrowLeft size={20} /> Back to Showcase</button>
                     <h1 className="text-4xl font-bold text-white mb-8 text-center">{project.title}</h1>
                     <div className="rounded-2xl border border-white/10 overflow-hidden bg-black/50"><img src={project.thumbnailUrl} className="w-full h-auto" alt={`${project.title} certificate`} /></div>
                     <div className="mt-10">
                         <p className="text-purple-400 font-bold mb-6">{[project.role, project.date].filter(Boolean).join(', ')}</p>
                         {renderContentBlocks(project.contentBlocks, 'blog')}
                         {!!project.techStack?.length && <div className="flex flex-wrap gap-2">{project.techStack.map((tech) => <span key={tech} className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-xs font-bold text-gray-300">{tech}</span>)}</div>}
                     </div>
                  </div>
              </div>
          </div>
      </>
  )
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; label: string; icon?: React.ReactNode }> = ({ active, onClick, label, icon }) => (
    <button 
        onClick={onClick} 
        className={`
            relative flex-1 flex items-center justify-center gap-3 py-4 rounded-lg transition-all duration-300 font-bold text-sm uppercase tracking-wider border
            ${active 
                ? 'bg-purple-500/20 border-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]' 
                : 'bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/5'
            }
        `}
    >
        {icon && <span className={active ? 'text-white' : 'text-gray-500 transition-colors group-hover:text-white'}>{icon}</span>}
        <span>{label}</span>
    </button>
);

// A real link, so it can be opened in a new tab, copied and found by Google,
// while a plain click still opens the item in place.
const cardLink = (item: Project, open: () => void) => ({
  href: itemPath(item),
  onClick: (e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open();
  },
});

const RetroProjectCard: React.FC<{ item: Project; index: number; onClick: () => void }> = ({ item, index, onClick }) => {
  const layoutType = index % 3; // 0, 1, 2 for varied layouts

  return (
    <a
      {...cardLink(item, onClick)}
      aria-label={item.title}
      className="group relative h-[450px] bg-black border-t border-l border-r border-b border-white overflow-hidden cursor-pointer hover:bg-[#080808] transition-colors duration-300 flex flex-col"
    >
      {/* Layout 0: Number TL, Content TR, Image Bottom */}
      {layoutType === 0 && (
        <>
          <div className="absolute top-0 left-0 p-6 z-0 pointer-events-none select-none">
            <span className="text-[120px] font-black text-white/5 tracking-tighter leading-none">{item.number}</span>
          </div>
          
          <div className="relative z-10 p-8 flex flex-col items-end w-full">
             <h3 className="text-2xl font-black text-white leading-tight mb-2 text-right mt-2 drop-shadow-md">{item.title}</h3>
             <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">{item.role}</p>
             <div className="flex gap-2">
                {item.techStack.slice(0,3).map((t,i) => <div key={i} className="p-1.5 bg-[#111] border border-white/10 rounded-md">{getTechIcon(t)}</div>)}
             </div>
          </div>

          <div className="mt-auto w-full p-6 pt-0 h-[60%] relative z-10">
             <div className="w-full h-full overflow-hidden rounded-2xl border border-white/10 relative">
                 <img loading="lazy" src={item.thumbnailUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100" alt={item.title} />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
             </div>
          </div>
        </>
      )}

      {/* Layout 1: Image Top, Number BL, Content BR */}
      {layoutType === 1 && (
        <>
           <div className="w-full p-6 pb-0 h-[55%] relative z-10">
              <div className="w-full h-full overflow-hidden rounded-2xl border border-white/10 relative">
                 <img loading="lazy" src={item.thumbnailUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100" alt={item.title} />
                 <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent"></div>
              </div>
          </div>

          <div className="flex-1 relative p-8 flex items-end justify-end z-10">
            <div className="absolute bottom-0 left-6 z-0 pointer-events-none select-none">
                <div className="text-[120px] font-black text-white/5 tracking-tighter leading-none">
                    {item.number}
                </div>
            </div>
            <div className="flex flex-col items-end relative z-10">
                <h3 className="text-2xl font-black text-white leading-tight mb-2 text-right drop-shadow-md">{item.title}</h3>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">{item.role}</p>
                <div className="flex gap-2">
                    {item.techStack.slice(0,3).map((t,i) => <div key={i} className="p-1.5 bg-[#111] border border-white/10 rounded-md">{getTechIcon(t)}</div>)}
                </div>
            </div>
          </div>
        </>
      )}

      {/* Layout 2: Number TR, Content TL, Image Bottom Right */}
      {layoutType === 2 && (
        <>
          <div className="absolute top-0 right-6 z-0 pointer-events-none select-none">
            <span className="text-[120px] font-black text-white/5 tracking-tighter leading-none">{item.number}</span>
          </div>

          <div className="relative z-10 p-8 flex flex-col items-start w-full mt-2">
             <h3 className="text-2xl font-black text-white leading-tight mb-2 drop-shadow-md">{item.title}</h3>
             <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">{item.role}</p>
             <div className="flex gap-2">
                {item.techStack.slice(0,3).map((t,i) => <div key={i} className="p-1.5 bg-[#111] border border-white/10 rounded-md">{getTechIcon(t)}</div>)}
             </div>
          </div>

          <div className="absolute bottom-6 right-6 w-[80%] h-[60%] z-10">
             <div className="w-full h-full overflow-hidden rounded-2xl border border-white/10 relative z-0">
                <img loading="lazy" src={item.thumbnailUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100" alt={item.title} />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/60 to-transparent"></div>
             </div>
          </div>
        </>
      )}
    </a>
  );
};

// New MagazineBlogCard component
const MagazineBlogCard: React.FC<{ item: Project; onClick: () => void }> = ({ item, onClick }) => {
    const blogCategory = item.techStack?.[0]?.toUpperCase() || 'ARTICLE'; // Use first tech as category, default to 'ARTICLE'

    return (
        <a
            {...cardLink(item, onClick)}
            className="group relative bg-[#0a0a0a] rounded-2xl overflow-hidden border border-white/10 p-6 
                       flex flex-col cursor-pointer hover:border-blue-500/50 transition-colors duration-300 shadow-lg"
        >
            {/* Thumbnail Image */}
            <div className="w-full h-48 overflow-hidden rounded-xl mb-6 border border-white/10">
                <img 
                    loading="lazy"
                    src={item.thumbnailUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                />
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col">
                <div className="flex items-center gap-3 mb-3">
                    <span className="inline-block px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest">
                        {blogCategory}
                    </span>
                    <span className="text-gray-500 text-[10px] uppercase tracking-widest font-mono">
                        {item.date}
                    </span>
                </div>

                <h3 className="text-2xl font-black text-white leading-tight mb-2 group-hover:text-blue-400 transition-colors">
                    {item.title}
                </h3>
                <p className="text-gray-400 text-sm italic mb-4">
                    By {item.role}
                </p>
                <p className="text-gray-300 text-sm leading-relaxed mb-6 line-clamp-3">
                    {item.description}
                </p>
                
                <div className="mt-auto">
                    <span className="text-blue-400 hover:text-blue-300 text-sm font-bold flex items-center gap-1 transition-colors">
                        Read More <ArrowRight size={14} />
                    </span>
                </div>
            </div>
        </a>
    );
};
