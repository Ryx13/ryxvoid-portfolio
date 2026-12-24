import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { CipherTitle } from './Layout';
import { Download, Github, Linkedin, Instagram, ExternalLink, Mail, User, Send, FileText, Code, Globe, Award, Database, Server, Terminal, Layout, Smartphone, Box, Shield, Briefcase, CheckCircle, MessageSquare, GraduationCap, Clock, MapPin, Cpu, Zap, Layers, Share2, ArrowDown, Activity, PenTool, Monitor, X, ChevronLeft, ChevronRight, FolderOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useData } from './DataContext';
import SpotlightCard from './SpotlightCard';
import Magnet from './Magnet';
import { CircuitBoard, CyberGrid } from './Backgrounds';
import Threads from './Threads';
import ProfileCard from './ProfileCard';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const ICON_MAP: Record<string, any> = {
  Layout, Code, Terminal, Globe, Smartphone, Server, Database, Box, Shield,
  Award, FileText, User, Cpu, Zap, Layers, Activity, PenTool, Monitor, Briefcase
};

/* --- TYPEWRITER COMPONENT --- */
const Typewriter: React.FC<{ words: string[]; speed?: number; pause?: number }> = ({ words, speed = 100, pause = 2000 }) => {
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(speed);

  useEffect(() => {
    if (!words || words.length === 0) return;

    const i = loopNum % words.length;
    const fullText = words[i];

    const handleTyping = () => {
      setText(isDeleting ? fullText.substring(0, text.length - 1) : fullText.substring(0, text.length + 1));
      setTypingSpeed(isDeleting ? speed / 2 : speed);

      if (!isDeleting && text === fullText) {
        setTimeout(() => setIsDeleting(true), pause);
      } else if (isDeleting && text === '') {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [text, isDeleting, loopNum, words, speed, pause, typingSpeed]);

  const currentFullWord = words[loopNum % words.length] || '';
  const splitIndex = currentFullWord.indexOf(' ');
  
  let part1 = text;
  let part2 = '';

  if (splitIndex !== -1) {
    if (text.length > splitIndex) {
        part1 = text.substring(0, splitIndex);
        part2 = text.substring(splitIndex + 1);
    } else {
        part1 = text;
        part2 = '';
    }
  }

  const cursor = <span className="animate-pulse text-inherit inline-block ml-1 font-light align-baseline opacity-80">|</span>;

  return (
    <div className="flex flex-col items-center leading-[0.9] tracking-tighter">
      <div className="text-white block w-full text-center min-h-[1.1em] overflow-visible whitespace-nowrap">
         {part1}
         {(splitIndex === -1 || text.length <= splitIndex) && cursor}
      </div>
      <div className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-500 block w-full text-center min-h-[1.1em] overflow-visible whitespace-nowrap">
         {part2}
         {(splitIndex !== -1 && text.length > splitIndex) && cursor}
      </div>
    </div>
  );
};

// Define color constant outside to prevent re-creation on re-renders
// FIX: Explicitly type `threadColor` as a tuple to match the `uColor` prop of the `Threads` component.
const threadColor: [number, number, number] = [1.0, 1.0, 1.0];

/* --- HOME SECTION REDESIGNED --- */
export const HomeSection: React.FC = () => {
  const { home } = useData();
  const [activeRoleIndex, setActiveRoleIndex] = useState(0);
  const title = home.titleLine1 || "RYXVOID";
  const hasResume = home.resumeUrl && home.resumeUrl !== '#';

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveRoleIndex((prev) => (prev + 1) % (home.dynamicTitles?.length || 1));
    }, 3000);
    return () => clearInterval(interval);
  }, [home.dynamicTitles]);

  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };
  
  return (
    <section id="home" className="min-h-screen flex flex-col items-center justify-center relative py-20 overflow-hidden w-full bg-black">
      <div className="absolute inset-0 z-0">
        <Threads 
          uColor={threadColor} 
          amplitude={1.5} 
          distance={0.1} 
          enableMouseInteraction 
        />
      </div>


      <div className="w-[90%] max-w-7xl z-10 mx-auto flex flex-col items-center justify-center relative -mt-36">
        
        {/* Main Title - Custom Animation Class 'reveal-home-title' */}
        <div className="reveal-home-title text-center w-full flex flex-col items-center">
            <h1 className="text-6xl md:text-9xl font-black text-white tracking-tighter leading-[0.8] mb-8 flex flex-wrap justify-center gap-1 md:gap-3">
                {title.split('').map((char, i) => (
                    <span key={i} className="title-char inline-block opacity-0" style={{ transform: 'translateY(50px)', filter: 'blur(10px)' }}>{char === ' ' ? '\u00A0' : char}</span>
                ))}
            </h1>
            
            {/* Role Switcher - added reveal-text so it fades in with generic animation */}
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12 mt-6 reveal-text">
                {home.dynamicTitles?.map((role, idx) => (
                    <div 
                        key={idx} 
                        className={`relative px-4 py-2 transition-all duration-700 ${
                            activeRoleIndex === idx 
                            ? 'opacity-100 scale-110' 
                            : 'opacity-30 blur-[1px] grayscale'
                        }`}
                    >
                        {/* Brackets for active role */}
                        {activeRoleIndex === idx && (
                            <div className="absolute inset-0 pointer-events-none">
                                <div className="absolute inset-0 bg-purple-500/10 blur-md rounded-lg"></div>
                                <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]"></div>
                                <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]"></div>
                                <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]"></div>
                                <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]"></div>
                            </div>
                        )}
                        <span className={`text-sm md:text-lg font-bold tracking-widest uppercase transition-colors duration-700 ${activeRoleIndex === idx ? 'text-white' : 'text-gray-400'}`}>
                            {role}
                        </span>
                    </div>
                ))}
            </div>

            {/* CTA Row */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-12 reveal-text">
                {hasResume && (
                    <a
                        href={home.resumeUrl}
                        download
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-purple-500 hover:text-white transition-all shadow-lg active:scale-[0.98]"
                    >
                        <Download size={16} /> Download CV
                    </a>
                )}
                <button
                    onClick={scrollToContact}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all active:scale-[0.98]"
                >
                    Get In Touch
                </button>
            </div>
        </div>
      </div>

      {/* Floating UI Elements */}
      <div className="absolute bottom-12 left-12 hidden md:flex flex-col items-center gap-4 animate-fade-in delay-700">
          <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center relative group cursor-pointer animate-spin-slow">
              <div className="absolute inset-0 border-t border-purple-500 rounded-full"></div>
              <ArrowDown size={18} className="text-white -rotate-45" />
          </div>
          <span className="text-[10px] font-bold text-gray-600 uppercase tracking-[0.3em] vertical-text">Scroll Down</span>
      </div>
    </section>
  );
};

/* --- ABOUT SECTION --- */
export const AboutSection: React.FC = () => {
    const { about, home } = useData();

    return (
        <section id="about" className="py-24 relative flex items-center justify-center">
             <div className="w-[90%] max-w-[1200px] relative z-10">
                <div className="relative group reveal-text">
                    <div className="absolute -inset-[1px] bg-gradient-to-r from-purple-600 via-violet-600 to-blue-600 rounded-[32px] opacity-30 blur-sm group-hover:opacity-50 transition duration-1000"></div>
                    
                    <div className="relative bg-black rounded-[30px] overflow-hidden">
                        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none"></div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 items-stretch">
                            <div className="p-10 md:p-14 lg:p-16 flex flex-col justify-center">
                                <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight">About Me</h2>
                                <div className="h-1.5 w-24 bg-midnight rounded-full mb-8"></div>
                                <p className="text-gray-400 text-base md:text-lg leading-relaxed mb-10 font-medium">
                                    {about.bio}
                                </p>
                                <div className="grid grid-cols-2 gap-10 mb-10">
                                    {about.stats.slice(0, 2).map((stat, i) => ( 
                                        <div key={i}>
                                            <div className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tight">
                                                {stat.value}<span className="text-purple-500">+</span>
                                            </div>
                                            <div className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-widest">{stat.label}</div>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-xs md:text-sm text-gray-500 font-mono italic tracking-wide">
                                    "{about.quote || "Working with heart, creating with mind."}"
                                </p>
                            </div>
                            <div className="relative bg-[#080808] border-t lg:border-t-0 lg:border-l border-white/5 p-10 md:p-16 flex items-center justify-center overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent"></div>
                                <div className="relative w-full max-w-[340px] z-10 transform translate-y-2">
                                    <ProfileCard 
                                        name={about.title}
                                        title={about.currentFocus}
                                        handle={about.handle}
                                        status={about.status}
                                        contactText="Contact Me"
                                        avatarUrl={about.avatarUrl || ''}
                                        showUserInfo={false}
                                        enableTilt={true}
                                        enableMobileTilt={false}
                                        className="w-full shadow-2xl"
                                        onContactClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
             </div>
        </section>
    );
};

/* --- REDESIGNED CAPABILITIES SECTION (TABBED INTERFACE) --- */
export const SkillsEducationSection: React.FC = () => {
  const { skills, education, experience, services } = useData();
  const [activeTab, setActiveTab] = useState<'skills' | 'experience' | 'education' | 'services'>('skills');
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const timelineLineRef = useRef<HTMLDivElement>(null);

  // Animate content when tab changes
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
        if (contentRef.current) {
            // Base fade in for content container
            gsap.fromTo(contentRef.current,
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", clearProps: "all" }
            );
        }
        
        // Stagger animation for generic tab items
        const items = contentRef.current?.querySelectorAll('.tab-anim-item');
        if (items && items.length > 0) {
            gsap.fromTo(items,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: "power2.out", delay: 0.1 }
            );
        }

        // EXPERIENCE ANIMATIONS
        if (activeTab === 'experience') {
            // Animate timeline line drawing down
            if (timelineLineRef.current) {
                gsap.fromTo(timelineLineRef.current, 
                    { height: '0%' },
                    { 
                        height: '100%', 
                        duration: 1.5, 
                        ease: "power2.inOut",
                        delay: 0.2
                    }
                );
            }

            // Animate dots popping in
            const dots = contentRef.current?.querySelectorAll('.timeline-dot');
            if (dots && dots.length > 0) {
                gsap.fromTo(dots,
                    { scale: 0, opacity: 0 },
                    { 
                        scale: 1, 
                        opacity: 1, 
                        duration: 0.6, 
                        stagger: 0.2, 
                        ease: "back.out(1.7)",
                        delay: 0.4 
                    }
                );
            }

            // Animate cards sliding in from sides
            const leftCards = contentRef.current?.querySelectorAll('.experience-card-left');
            if (leftCards && leftCards.length > 0) {
                gsap.fromTo(leftCards,
                    { x: -50, opacity: 0, rotationY: 15 },
                    { 
                        x: 0, 
                        opacity: 1, 
                        rotationY: 0,
                        duration: 0.8, 
                        stagger: 0.2, 
                        ease: "back.out(1.2)",
                        delay: 0.5
                    }
                );
            }

            const rightCards = contentRef.current?.querySelectorAll('.experience-card-right');
            if (rightCards && rightCards.length > 0) {
                gsap.fromTo(rightCards,
                    { x: 50, opacity: 0, rotationY: -15 },
                    { 
                        x: 0, 
                        opacity: 1, 
                        rotationY: 0,
                        duration: 0.8, 
                        stagger: 0.2, 
                        ease: "back.out(1.2)",
                        delay: 0.6 // Slight offset from left cards
                    }
                );
            }
        }
    }, sectionRef);
    return () => ctx.revert();
  }, [activeTab]);

  const tabs = [
      { id: 'skills', label: 'The Arsenal', icon: <Cpu size={16} /> },
      { id: 'experience', label: 'Experience', icon: <Briefcase size={16} /> },
      { id: 'education', label: 'Academic', icon: <GraduationCap size={16} /> },
      { id: 'services', label: 'Expertise', icon: <Zap size={16} /> },
  ];

  return (
    <section id="capabilities" ref={sectionRef} className="py-24 relative bg-black/40 backdrop-blur-sm min-h-[800px]">
       <div className="absolute inset-0 z-0 opacity-15 pointer-events-none"><CircuitBoard /></div>
       
       <div className="w-[90%] max-w-7xl mx-auto relative z-10">
          
          {/* HEADER */}
          <div className="mb-12 reveal-text flex flex-col items-center text-center">
                <CipherTitle text="Capabilities" className="text-5xl md:text-7xl font-black mb-12 w-fit text-white tracking-tighter" />
          </div>

          {/* TAB NAVIGATION */}
          <div className="flex flex-wrap justify-center gap-4 mb-16 reveal-text">
              {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-full border transition-all duration-300 font-bold uppercase tracking-wider text-xs md:text-sm ${
                        activeTab === tab.id 
                        ? 'bg-purple-500/20 border-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]' 
                        : 'bg-[#0a0a0a] border-white/10 text-gray-500 hover:border-white/30 hover:text-white'
                    }`}
                  >
                      {tab.icon}
                      {tab.label}
                  </button>
              ))}
          </div>

          {/* TAB CONTENT AREA */}
          <div ref={contentRef} className="min-h-[500px]">
              
              {/* SKILLS TAB */}
              {activeTab === 'skills' && (
                  <div className="w-full">
                      <div className="text-center mb-10 tab-anim-item">
                        <h3 className="text-3xl font-black text-white mb-2">Technical Proficiency</h3>
                        <p className="text-gray-400">Tools and technologies I use to build digital products.</p>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-6">
                        {skills.map((skill) => {
                            const Icon = ICON_MAP[skill.iconName] || Code;
                            return (
                                <Magnet key={skill.id} padding={15} strength={3} className="tab-anim-item">
                                    <SpotlightCard spotlightColor='rgba(139, 92, 246, 0.12)' className="aspect-square bg-[#080808] border border-white/5 rounded-2xl flex flex-col items-center justify-center gap-3 hover:border-white/20 transition-all duration-500 group cursor-default relative overflow-hidden p-0 shadow-lg">
                                        <div className={`absolute inset-0 opacity-0 group-hover:opacity-[0.08] transition-opacity ${skill.bg}`}></div>
                                        <div className={`p-3 rounded-xl bg-white/[0.05] text-gray-400 group-hover:text-white group-hover:scale-110 transition-all duration-500`}><Icon size={28} /></div>
                                        <span className={`text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-gray-100 transition-colors px-2 text-center`}>{skill.name}</span>
                                    </SpotlightCard>
                                </Magnet>
                            )
                        })}
                      </div>
                  </div>
              )}

              {/* EXPERIENCE TAB */}
              {activeTab === 'experience' && (
                  <div className="max-w-4xl mx-auto">
                      <div className="text-center mb-12 tab-anim-item">
                        <h3 className="text-3xl font-black text-white mb-2">My Journey</h3>
                        <p className="text-gray-400">A timeline of my professional career and growth.</p>
                      </div>
                      <div className="space-y-8 relative pl-8 ml-4 md:ml-0 md:pl-0">
                          
                          {/* Central Line Container */}
                          <div className="hidden md:block absolute left-[50%] top-0 bottom-0 w-px -ml-px bg-white/5 h-full">
                               {/* Animated Filling Line */}
                               <div ref={timelineLineRef} className="w-full bg-gradient-to-b from-purple-500 via-blue-500 to-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                          </div>
                          
                          {/* Mobile Line */}
                          <div className="md:hidden absolute left-0 top-0 bottom-0 w-px bg-white/10 h-full"></div>

                          {experience.map((item, index) => (
                             <div key={item.id} className="flex flex-col md:flex-row gap-6 md:gap-10 relative group mb-12 last:mb-0">
                                 
                                 {/* Central Dot */}
                                 <div className="hidden md:flex timeline-dot absolute left-[50%] top-0 -ml-[6px] w-[12px] h-[12px] rounded-full border-2 border-purple-500 bg-[#0a0a0a] z-10 shadow-[0_0_15px_rgba(168,85,247,0.8)] group-hover:scale-150 group-hover:bg-purple-500 transition-all duration-300"></div>
                                 
                                 {/* Mobile Dot */}
                                 <div className="md:hidden absolute -left-[5px] top-2 w-2.5 h-2.5 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>

                                 {/* Left Content (Date for Desktop) */}
                                 <div className={`md:w-1/2 flex flex-col ${index % 2 === 0 ? 'md:items-end md:text-right md:pr-12' : 'md:items-start md:text-left md:pl-12 md:order-last'}`}>
                                    <span className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-purple-400 text-xs font-bold font-mono mb-2 md:mb-0 w-fit backdrop-blur-md shadow-lg group-hover:border-purple-500/50 transition-colors">{item.year}</span>
                                 </div>

                                 {/* Right Content (Card) */}
                                 <div className={`md:w-1/2 ${index % 2 === 0 ? 'md:pl-12 experience-card-right' : 'md:pr-12 md:text-right md:items-end experience-card-left'}`}>
                                     <SpotlightCard className={`bg-[#0a0a0a] border border-white/10 p-6 rounded-2xl hover:border-purple-500/40 transition-all group-hover:bg-white/[0.02] shadow-xl ${index % 2 !== 0 ? 'md:ml-auto' : ''}`} spotlightColor="rgba(168, 85, 247, 0.1)">
                                        <div className={`flex items-center gap-4 mb-4 ${index % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}>
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-purple-900/30 shrink-0 transform group-hover:rotate-12 transition-transform duration-500 overflow-hidden">
                                                {item.logo && (item.logo.startsWith('http') || item.logo.startsWith('data:') || item.logo.startsWith('blob:')) ? (
                                                    <img src={item.logo} alt={item.company} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span>{item.logo}</span>
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="text-xl font-bold text-white group-hover:text-purple-300 transition-colors">{item.role}</h4>
                                                <div className="text-blue-400 font-bold text-sm">{item.company}</div>
                                            </div>
                                        </div>
                                        <p className="text-gray-400 text-sm leading-relaxed mb-4">{item.description}</p>
                                        <div className={`flex flex-wrap gap-2 ${index % 2 !== 0 ? 'md:justify-end' : ''}`}>
                                            {item.tech.map((t, i) => (
                                                <span key={i} className="text-[10px] px-2.5 py-1 rounded bg-white/5 text-gray-300 border border-white/10 group-hover:border-purple-500/20 transition-colors">{t}</span>
                                            ))}
                                        </div>
                                     </SpotlightCard>
                                 </div>
                             </div>
                          ))}
                      </div>
                  </div>
              )}

              {/* EDUCATION TAB */}
              {activeTab === 'education' && (
                   <div className="max-w-5xl mx-auto">
                        <div className="text-center mb-10 tab-anim-item">
                            <h3 className="text-3xl font-black text-white mb-2">Academic Background</h3>
                        </div>
                        {education.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {education.map((item) => {
                                    const isOngoing = item.status === 'Ongoing';
                                    return (
                                    <SpotlightCard key={item.id} className="tab-anim-item bg-[#0a0a0a] p-8 rounded-3xl border border-white/5 hover:border-purple-500/30 transition-all group relative overflow-hidden" spotlightColor="rgba(168, 85, 247, 0.15)">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 blur-[50px] rounded-full pointer-events-none"></div>
                                        <div className="flex justify-between items-start mb-6">
                                            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold border bg-purple-500/10 text-purple-400 border-purple-500/20">{item.year}</span>
                                            <div className="p-2 bg-white/5 rounded-lg text-purple-400"><Award size={24} /></div>
                                        </div>
                                        <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-purple-300 transition-colors">{item.title}</h3>
                                        <div className="flex items-center gap-2 text-gray-400 text-sm mb-6"><MapPin size={14} className="text-purple-500" /> {item.institution}</div>
                                        <div className="h-px w-full bg-white/5 mb-4"></div>
                                        <div className={`flex items-center gap-2 text-xs font-bold ${isOngoing ? 'text-yellow-500' : 'text-green-500'}`}>
                                            {isOngoing ? <Clock size={14} /> : <CheckCircle size={14} />} 
                                            {item.status || 'Completed'}
                                        </div>
                                    </SpotlightCard>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center text-gray-500 py-20 border border-white/5 rounded-2xl tab-anim-item">
                                <GraduationCap size={48} className="mx-auto mb-4 opacity-50"/>
                                <p>No academic records found.</p>
                            </div>
                        )}
                   </div>
              )}

              {/* SERVICES TAB */}
              {activeTab === 'services' && (
                  <div className="max-w-7xl mx-auto">
                        <div className="text-center mb-16 tab-anim-item">
                            <h3 className="text-3xl font-black text-white mb-2">Areas of Expertise</h3>
                            <p className="text-gray-400">Core competencies across offensive security and secure development.</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
                            {services.map((service, index) => {
                                const Icon = ICON_MAP[service.iconName] || Layers;
                                return (
                                    <div 
                                      key={service.id} 
                                      className="tab-anim-item h-full" 
                                      style={{ 
                                        animationDelay: `${index * 0.1}s` 
                                      }}
                                    >
                                        <div 
                                          className="h-full animate-float hover:z-10 relative"
                                          style={{ 
                                            animationDelay: `${index * 0.5}s`,
                                            animationDuration: '6s'
                                          }}
                                        >
                                          <SpotlightCard 
                                            className="h-full bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 hover:border-blue-500/50 transition-all duration-500 group flex flex-col items-center text-center relative overflow-hidden" 
                                            spotlightColor="rgba(59, 130, 246, 0.15)"
                                          >
                                              {/* Animated Background Mesh */}
                                              <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-700">
                                                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.4),transparent_50%)]"></div>
                                                  <div className="w-full h-full bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
                                              </div>

                                              {/* Icon */}
                                              <div className="relative mb-8">
                                                  <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                                  <div className="w-20 h-20 bg-gradient-to-br from-[#1a1a1a] to-black border border-white/10 rounded-2xl flex items-center justify-center text-white group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500 relative z-10 shadow-2xl">
                                                      <Icon size={32} className="text-blue-400 group-hover:text-white transition-colors duration-300" />
                                                  </div>
                                                  {/* Orbiting particles (CSS animation) */}
                                                  <div className="absolute inset-0 animate-spin-slow opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                                                      <div className="absolute top-0 left-1/2 w-1.5 h-1.5 bg-blue-400 rounded-full blur-[1px]"></div>
                                                  </div>
                                                  <div className="absolute inset-0 animate-spin-reverse-slow opacity-0 group-hover:opacity-100 transition-opacity duration-700" style={{ animationDuration: '8s' }}>
                                                      <div className="absolute bottom-0 right-1/2 w-1 h-1 bg-purple-400 rounded-full blur-[1px]"></div>
                                                  </div>
                                              </div>
                                              
                                              <h3 className="text-2xl font-black text-white mb-4 group-hover:text-blue-400 transition-colors duration-300 relative z-10">
                                                  {service.title}
                                              </h3>
                                              
                                              <p className="text-gray-400 leading-relaxed text-sm group-hover:text-gray-300 transition-colors duration-300 relative z-10">
                                                  {service.description}
                                              </p>
                                          </SpotlightCard>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                  </div>
              )}
          </div>
       </div>
    </section>
  );
};

/* --- CONTACT SECTION --- */
/* --- ACHIEVEMENTS FOLDER (HTB/THM completion proof) --- */
export const AchievementsGallery: React.FC = () => {
    const { achievements } = useData();
    const [isOpen, setIsOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

    // Close lightbox/folder on Escape, and navigate the lightbox with arrow keys.
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (lightboxIndex !== null) setLightboxIndex(null);
                else setIsOpen(false);
            } else if (lightboxIndex !== null && achievements) {
                if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? null : (i + 1) % achievements.length));
                if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? null : (i - 1 + achievements.length) % achievements.length));
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, lightboxIndex, achievements]);

    if (!achievements || achievements.length === 0) return null;

    const peekItems = achievements.slice(0, 5);
    const mid = (peekItems.length - 1) / 2;

    return (
        <section id="achievements" className="py-20 relative">
            <div className="w-[90%] max-w-4xl mx-auto relative z-10 flex flex-col items-center">
                <div className="mb-16 text-center flex flex-col items-center">
                    <CipherTitle text="Machine Completions" className="text-4xl md:text-6xl font-black mb-4 w-fit text-white tracking-tighter" />
                    <p className="text-gray-400 max-w-xl">
                        Proof-of-completion from active HackTheBox and TryHackMe machines. Detailed writeups aren't published for active machines per platform rules — these are the completion badges.
                    </p>
                </div>

                {/* Closed folder teaser */}
                <motion.button
                    onClick={() => setIsOpen(true)}
                    className="relative w-72 h-48 md:w-80 md:h-52 focus:outline-none group cursor-pointer"
                    whileHover={{ y: -6 }}
                    whileTap={{ scale: 0.97 }}
                    aria-label="Open machine completions folder"
                >
                    {/* Peeking photos, fanned out behind the folder front */}
                    {peekItems.map((a, i) => (
                        <motion.img
                            key={a.id}
                            src={a.imageUrl}
                            alt=""
                            className="absolute left-1/2 top-0 w-28 h-16 md:w-32 md:h-20 object-cover rounded-md border-2 border-black shadow-xl"
                            style={{ transformOrigin: 'bottom center' }}
                            initial={{ opacity: 0, y: 10, x: '-50%', rotate: 0 }}
                            animate={{
                                opacity: 1,
                                y: 0,
                                x: `calc(-50% + ${(i - mid) * 34}px)`,
                                rotate: (i - mid) * 7,
                            }}
                            whileHover={{ y: -10, transition: { duration: 0.2 } }}
                            transition={{ delay: i * 0.08, type: 'spring', stiffness: 220, damping: 20 }}
                        />
                    ))}

                    {/* Folder back panel + tab */}
                    <div className="absolute inset-x-0 bottom-0 h-36 md:h-40 bg-gradient-to-b from-purple-400 to-purple-500 rounded-b-2xl rounded-tr-2xl shadow-2xl border border-purple-300/40" />
                    <div className="absolute left-4 top-3 md:top-2 w-20 h-6 bg-purple-400 rounded-t-md" />

                    {/* Folder front flap — sits lower, tucking the peeking photos "inside" */}
                    <div className="absolute inset-x-0 bottom-0 h-24 md:h-28 bg-gradient-to-b from-purple-300 to-purple-400 rounded-b-2xl shadow-inner border-t border-purple-200/60 group-hover:h-20 md:group-hover:h-24 transition-all duration-300" />

                    <div className="absolute inset-x-0 bottom-5 flex flex-col items-center justify-center gap-1 text-black/80">
                        <FolderOpen size={22} className="opacity-80" />
                        <span className="text-xs font-bold uppercase tracking-widest">{achievements.length} Completion{achievements.length !== 1 ? 's' : ''} — Click to Open</span>
                    </div>
                </motion.button>
            </div>

            {/* Open folder — full gallery */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="fixed inset-0 z-[90] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-10"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                    >
                        <motion.div
                            className="bg-[#0a0a0a] border border-purple-500/20 rounded-3xl w-full max-w-5xl max-h-[85vh] overflow-y-auto p-6 md:p-10 relative scrollbar-thin scrollbar-thumb-white/10"
                            initial={{ scale: 0.85, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setIsOpen(false)}
                                className="absolute top-4 right-4 md:top-6 md:right-6 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 transition-colors z-10"
                                aria-label="Close"
                            >
                                <X size={18} />
                            </button>

                            <h3 className="text-2xl md:text-3xl font-black text-white mb-1">Machine Completions</h3>
                            <p className="text-gray-500 text-sm mb-8">{achievements.length} proof-of-completion badge{achievements.length !== 1 ? 's' : ''} · click any to enlarge</p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {achievements.map((a, i) => (
                                    <motion.button
                                        key={a.id}
                                        onClick={() => setLightboxIndex(i)}
                                        className="group relative bg-black/40 border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/40 transition-colors text-left"
                                        initial={{ opacity: 0, y: 15 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.04 }}
                                    >
                                        <div className="aspect-video overflow-hidden bg-black/40">
                                            <img src={a.imageUrl} alt={a.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                        </div>
                                        <div className="p-4 flex items-center justify-between">
                                            <span className="text-sm font-bold text-white">{a.label}</span>
                                            <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest border border-purple-500/30 rounded-full px-2 py-1 shrink-0 ml-2">{a.platform}</span>
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Lightbox — single enlarged image with prev/next */}
            <AnimatePresence>
                {lightboxIndex !== null && (
                    <motion.div
                        className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLightboxIndex(null)}
                    >
                        <button
                            onClick={() => setLightboxIndex(null)}
                            className="absolute top-6 right-6 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 transition-colors"
                            aria-label="Close"
                        >
                            <X size={22} />
                        </button>

                        {achievements.length > 1 && (
                            <>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i === null ? null : (i - 1 + achievements.length) % achievements.length)); }}
                                    className="absolute left-4 md:left-8 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-3 transition-colors"
                                    aria-label="Previous"
                                >
                                    <ChevronLeft size={22} />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i === null ? null : (i + 1) % achievements.length)); }}
                                    className="absolute right-4 md:right-8 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-3 transition-colors"
                                    aria-label="Next"
                                >
                                    <ChevronRight size={22} />
                                </button>
                            </>
                        )}

                        <motion.div
                            className="flex flex-col items-center gap-4 max-w-4xl max-h-full"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={achievements[lightboxIndex].imageUrl}
                                alt={achievements[lightboxIndex].label}
                                className="max-w-full max-h-[70vh] rounded-xl border border-white/10 shadow-2xl object-contain"
                            />
                            <div className="flex items-center gap-3 text-center">
                                <span className="text-white font-bold">{achievements[lightboxIndex].label}</span>
                                <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest border border-purple-500/30 rounded-full px-2 py-1">{achievements[lightboxIndex].platform}</span>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export const ContactGuestbookSection: React.FC = () => {
    const { home } = useData();
    const [website, setWebsite] = useState(''); // trap for bots, hidden from people
    const [cName, setCName] = useState('');
    const [cEmail, setCEmail] = useState('');
    const [cMessage, setCMessage] = useState('');
    const [isContactSending, setIsContactSending] = useState(false);
    const [contactSuccess, setContactSuccess] = useState(false);
    const [contactError, setContactError] = useState('');

    const handleContactSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!cName || !cEmail || !cMessage) return;
        setIsContactSending(true);
        setContactError('');

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: cName, email: cEmail, message: cMessage, website }),
            });

            if (response.ok) {
                setCName(''); setCEmail(''); setCMessage('');
                setContactSuccess(true);
                setTimeout(() => setContactSuccess(false), 5000);
            } else {
                const data = await response.json().catch(() => null);
                setContactError(data?.error || 'Failed to send. Please try again or email me directly.');
            }
        } catch {
            setContactError('Network error. Please email me directly.');
        } finally {
            setIsContactSending(false);
        }
    };

    return (
        <section id="contact" className="py-32 relative overflow-hidden bg-black">
            <div className="absolute inset-0 opacity-10 pointer-events-none"><CyberGrid /></div>
            <div className="absolute top-1/4 -left-20 w-[400px] h-[400px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-1/4 -right-20 w-[400px] h-[400px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>

            <div className="w-[90%] max-w-4xl mx-auto relative z-10">
                <div className="mb-20 text-center reveal-text flex flex-col items-center">
                    <CipherTitle text="Contact Me" className="text-5xl md:text-7xl font-black text-white mb-12 tracking-tighter" />
                    <p className="text-gray-400 text-lg max-w-2xl mx-auto">Interested in working together or have a question? Send me a message and I'll get back to you.</p>
                </div>

                <div className="reveal-card">
                    <div className="bg-black border border-white/5 rounded-[32px] p-10 shadow-2xl relative">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-3xl font-bold text-white tracking-tight">Get in Touch</h3>
                            <div className="text-gray-600"><Share2 size={24} /></div>
                        </div>
                        <p className="text-gray-400 text-sm mb-10 leading-relaxed max-w-xs">Have something to discuss? Fill in the form or reach me directly via the links below.</p>

                        <form onSubmit={handleContactSubmit} className="space-y-6">
                            <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="relative group">
                                    <input required maxLength={100} aria-label="Your name" autoComplete="name" type="text" value={cName} onChange={(e) => setCName(e.target.value)} className="w-full bg-[#18181b] border border-[#27272a] rounded-2xl px-12 py-4 text-white focus:outline-none focus:border-purple-500/50 transition-all placeholder-gray-600 text-sm" placeholder="Your Name" />
                                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-purple-500 transition-colors" />
                                </div>
                                <div className="relative group">
                                    <input required maxLength={200} aria-label="Your email" autoComplete="email" type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} className="w-full bg-[#18181b] border border-[#27272a] rounded-2xl px-12 py-4 text-white focus:outline-none focus:border-purple-500/50 transition-all placeholder-gray-600 text-sm" placeholder="Your Email" />
                                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-purple-500 transition-colors" />
                                </div>
                            </div>
                            <div className="relative group">
                                <textarea required maxLength={5000} aria-label="Your message" rows={6} value={cMessage} onChange={(e) => setCMessage(e.target.value)} className="w-full bg-[#18181b] border border-[#27272a] rounded-2xl px-12 py-4 text-white focus:outline-none focus:border-purple-500/50 transition-all resize-none placeholder-gray-600 text-sm" placeholder="Your Message"></textarea>
                                <MessageSquare size={18} className="absolute left-4 top-6 text-gray-600 group-focus-within:text-purple-500 transition-colors" />
                            </div>
                            <button type="submit" disabled={isContactSending} className="w-full py-4 bg-gradient-to-r from-[#7c3aed] to-[#3b82f6] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-purple-500/20 uppercase tracking-widest text-xs disabled:opacity-50">
                                <Send size={16} /> {isContactSending ? 'Sending...' : 'Send Message'}
                            </button>
                            {contactSuccess && <div role="status" className="text-green-400 text-center text-sm font-bold animate-pulse">✓ Message sent! I'll be in touch soon.</div>}
                            {contactError && <div role="alert" className="text-red-400 text-center text-sm font-bold">{contactError}</div>}
                        </form>

                        <div className="mt-12">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-[1px] w-8 bg-blue-500"></div>
                                <span className="text-white font-bold text-sm tracking-tight">Connect With Me</span>
                            </div>
                            <div className="flex gap-4">
                                {home.emailAddress && <a aria-label="Email" href={`mailto:${home.emailAddress}`} className="w-12 h-12 rounded-2xl bg-[#18181b] border border-[#27272a] flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-500 transition-all"><Mail size={20}/></a>}
                                {home.githubUrl && <a aria-label="GitHub" href={home.githubUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-2xl bg-[#18181b] border border-[#27272a] flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-500 transition-all"><Github size={20}/></a>}
                                {home.linkedinUrl && <a aria-label="LinkedIn" href={home.linkedinUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-2xl bg-[#18181b] border border-[#27272a] flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-500 transition-all"><Linkedin size={20}/></a>}
                                {home.htbUrl && <a aria-label="Hack The Box" href={home.htbUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-2xl bg-[#18181b] border border-[#27272a] flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-500 transition-all"><Shield size={20}/></a>}
                                {home.thmUrl && <a aria-label="TryHackMe" href={home.thmUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-2xl bg-[#18181b] border border-[#27272a] flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-500 transition-all"><Terminal size={20}/></a>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

const ContactItem: React.FC<{ icon: React.ReactNode; label: string; value: string; href: string }> = ({ icon, label, value, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-purple-500/30 transition-all group">
        <div className="w-10 h-10 rounded-lg bg-[#1a1a1a] flex items-center justify-center text-gray-400 group-hover:text-purple-400 transition-colors shadow-inner">
            {React.cloneElement(icon as React.ReactElement<any>, { size: 20 })}
        </div>
        <div>
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">{label}</h4>
            <p className="text-white text-sm font-bold group-hover:text-purple-300 transition-colors">{value}</p>
        </div>
        <ExternalLink size={14} className="ml-auto text-gray-600 group-hover:text-white opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
    </a>
);
