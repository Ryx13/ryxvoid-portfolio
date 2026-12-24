import React, { useState, useRef, useLayoutEffect } from 'react';
import { SectionTitle } from './Layout';
import { Shell, ShellActions } from './Terminal';
import { Download, Github, Linkedin, ExternalLink, Mail, User, Send, FileText, Code, Globe, Award, Database, Server, Terminal, Layout, Smartphone, Box, Shield, Briefcase, CheckCircle, MessageSquare, GraduationCap, Clock, MapPin, Cpu, Zap, Layers, Share2, Activity, PenTool, Monitor } from 'lucide-react';
import { useData } from './DataContext';
import SpotlightCard from './SpotlightCard';
import Magnet from './Magnet';
import { CircuitBoard, CyberGrid } from './Backgrounds';
import Threads from './Threads';
import ProfileCard from './ProfileCard';
import { gsap } from 'gsap';

const ICON_MAP: Record<string, any> = {
  Layout, Code, Terminal, Globe, Smartphone, Server, Database, Box, Shield,
  Award, FileText, User, Cpu, Zap, Layers, Activity, PenTool, Monitor, Briefcase
};

// uColor is a fixed tuple, kept outside so it isn't rebuilt on every render
const threadColor: [number, number, number] = [0.66, 0.55, 1.0];

/* --- FIRST SCREEN: who, what, and a terminal to try --- */
export const HomeSection: React.FC<ShellActions> = (actions) => {
  const { home, certificates, loading } = useData();
  const title = home.titleLine1 || 'Ryan Dube';
  const hasResume = home.resumeUrl && home.resumeUrl !== '#';
  // "eJPT — Junior Penetration Tester" is shown as "eJPT"
  const certs = certificates.map((c) => c.title.split(/ [—–-] /)).filter((parts) => parts.length > 1 && parts[0].length <= 8).map(([short]) => short);

  return (
    <section id="home" className="min-h-screen flex items-center relative pt-32 pb-20 overflow-hidden w-full bg-black">
      <div className="absolute inset-0 z-0 opacity-60"><Threads uColor={threadColor} amplitude={1.5} distance={0.1} enableMouseInteraction /></div>
      <div className="w-[90%] max-w-7xl mx-auto relative z-10 grid lg:grid-cols-[1.1fr_1fr] gap-14 lg:gap-16 items-center">
        <div className="min-w-0">
          {home.badge && <p className="inline-flex items-center gap-2.5 font-medium text-[#5fe3a1]"><span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#5fe3a1]" />{home.badge}</p>}
          <h1 aria-label={title} className="font-display font-extrabold text-white tracking-[-0.045em] leading-[0.86] text-[clamp(4rem,10.5vw,9rem)] mt-6 -ml-[0.04em]">
            {title.split(' ').map((word, w) => (
              <span key={w} aria-hidden="true" className="block">{word.split('').map((char, i) => <span key={i} className="title-char inline-block opacity-0">{char}</span>)}</span>
            ))}
          </h1>
          <div className="reveal-text">
            <p className="mt-8 text-xl md:text-2xl font-medium text-white text-balance">{(home.dynamicTitles || []).join(', ')}</p>
            <p className="mt-4 text-lg leading-relaxed text-gray-300 max-w-[56ch]">{home.description}</p>
            <p className="mt-4 text-gray-400">{[home.role, certs.length ? `Certified: ${certs.join(', ')}` : ''].filter(Boolean).join('. ')}</p>
            <div className="flex flex-wrap gap-3 mt-9">
              {hasResume && <a href={home.resumeUrl} download className="inline-flex items-center gap-2 rounded-lg px-6 py-3.5 font-semibold bg-white text-black hover:bg-midnight hover:text-white transition-colors"><Download size={18} /> Download CV</a>}
              <button type="button" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })} className="rounded-lg px-6 py-3.5 font-semibold text-white ring-1 ring-white/25 hover:bg-white/10 transition-colors">Get in touch</button>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-8 font-medium">
              {([['GitHub', home.githubUrl], ['LinkedIn', home.linkedinUrl], ['Hack The Box', home.htbUrl], ['TryHackMe', home.thmUrl], ['Instagram', home.instagramUrl]] as const).filter(([, url]) => url).map(([name, url]) => (
                <li key={name}><a href={url} target="_blank" rel="noreferrer" className="text-gray-300 underline decoration-white/25 underline-offset-4 hover:text-white hover:decoration-midnight">{name}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="min-w-0 rounded-2xl overflow-hidden bg-[#0e0c14]/95 ring-1 ring-white/15">
          <p className="px-5 py-3 border-b border-white/10 text-sm text-gray-400">Ask the terminal about me</p>
          <Shell key={String(loading)} {...actions} className="h-[25rem]" />
        </div>
      </div>
    </section>
  );
};

/* --- ABOUT SECTION --- */
export const AboutSection: React.FC = () => {
    const { about } = useData();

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
                                                {stat.value}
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
  const { skills, education, services } = useData();
  const [activeTab, setActiveTab] = useState<'skills' | 'education' | 'services'>('skills');
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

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

    }, sectionRef);
    return () => ctx.revert();
  }, [activeTab]);

  const tabs = [
      { id: 'skills', label: 'The Arsenal', icon: <Cpu size={16} /> },
      { id: 'education', label: 'Academic', icon: <GraduationCap size={16} /> },
      { id: 'services', label: 'Expertise', icon: <Zap size={16} /> },
  ];

  return (
    <section id="capabilities" ref={sectionRef} className="py-24 relative bg-black/40 backdrop-blur-sm min-h-[800px]">
       <div className="absolute inset-0 z-0 opacity-15 pointer-events-none"><CircuitBoard /></div>
       
       <div className="w-[90%] max-w-7xl mx-auto relative z-10">
          
          {/* HEADER */}
          <div className="mb-12 reveal-text flex flex-col items-center text-center">
                <SectionTitle title="Capabilities" />
          </div>

          {/* TAB NAVIGATION */}
          <div className="flex flex-wrap gap-4 mb-14 reveal-text">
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
                      <div className="mb-10 tab-anim-item">
                        <h3 className="text-3xl font-black text-white mb-2">Technical Proficiency</h3>
                        <p className="text-gray-400">What I use to find, exploit and fix weaknesses.</p>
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

              {/* EDUCATION TAB */}
              {activeTab === 'education' && (
                   <div className="max-w-5xl">
                        <div className="mb-10 tab-anim-item">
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
                        <div className="mb-12 tab-anim-item">
                            <h3 className="text-3xl font-black text-white mb-2">Areas of Expertise</h3>
                            <p className="text-gray-400">Core competencies across offensive security and secure development.</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                <div className="mb-20  reveal-text flex flex-col ">
                    <SectionTitle title="Contact Me" />
                    <p className="text-gray-400 text-lg max-w-2xl">Interested in working together or have a question? Send me a message and I'll get back to you.</p>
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
