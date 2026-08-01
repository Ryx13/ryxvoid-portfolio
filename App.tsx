
import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { TerminalModal } from './components/Terminal';
import { Showcase, ProjectDetailView } from './components/Showcase';
import { Workflow } from './components/Workflow';
import { AdminPanel, AdminLogin } from './components/Admin';
import { HomeSection, AboutSection, SkillsEducationSection, ContactGuestbookSection, AchievementsGallery } from './components/Pages';
import { Navbar } from './components/Layout';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Project } from './types';
import { Code, User, Github, Globe, LogOut, Shield, Linkedin, Instagram, Terminal as TerminalIcon } from 'lucide-react';
import { useData } from './components/DataContext'; 

gsap.registerPlugin(ScrollTrigger);

// SocialIcon component
const SocialIcon: React.FC<{ href: string; icon: React.ReactNode }> = ({ href, icon }) => (
  <a href={href} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-white transition-all duration-300 hover:-translate-y-1">
    {icon}
  </a>
);

export default function App() {
  const { home, loading: dataLoading, loadMessages } = useData(); 
  
  // Force scroll to top on mount to reset position on reload
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);
  
  // State to track animation phases
  const [introFinished, setIntroFinished] = useState(false); // Intro animation done (progress bar full)
  const [appReady, setAppReady] = useState(false); // Data loaded AND intro done AND exit animation finished

  const [showTerminal, setShowTerminal] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // On load, ask the server whether we already hold a valid session
  // cookie (HttpOnly, so we can't just check it client-side). This lets
  // a refresh keep an admin logged in without ever exposing a token to JS.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/status')
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data) => {
        if (!cancelled && data.authenticated) setIsAdminLoggedIn(true);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setCheckingSession(false);
      });
    return () => { cancelled = true; };
  }, []);

  // Pull the private message inbox only once we're actually authenticated.
  useEffect(() => {
    if (isAdminLoggedIn) loadMessages();
  }, [isAdminLoggedIn]);
  
  // Loading screen refs
  const welcomeScreenRef = useRef<HTMLDivElement>(null);
  // Ref for fixed social media buttons
  const fixedSocialsRef = useRef<HTMLDivElement>(null);

  // 1. Initial Intro Animation (Entrance + Progress Bar)
  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => setIntroFinished(true)
    });

    if (welcomeScreenRef.current) {
        // Animate elements in
        tl.fromTo(".welcome-icon", 
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: "back.out(1.7)" }
        )
        .fromTo(".welcome-text",
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" },
            "-=0.4"
        )
        .to(".welcome-progress", {
            width: "100%",
            duration: 2.5, // Slightly faster base duration, waits for data anyway
            ease: "power2.inOut"
        }, "-=0.5");
    }
  }, []);

  // 2. Exit Animation (Triggers only when Intro is Done AND Data is Loaded)
  useEffect(() => {
    if (introFinished && !dataLoading && welcomeScreenRef.current) {
        gsap.to(welcomeScreenRef.current, {
            opacity: 0,
            duration: 0.8,
            delay: 0.2,
            ease: "power2.inOut",
            onComplete: () => setAppReady(true)
        });
    }
  }, [introFinished, dataLoading]);

  // Prevent scrolling during loading
  useEffect(() => {
    if (!appReady) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
  }, [appReady]);

  // Prevent FOUC: Hide elements immediately on mount
  useLayoutEffect(() => {
    if (!isAdminLoggedIn) {
        gsap.set(".reveal-text, .reveal-card, .reveal-cards-container", { opacity: 0, y: 30 });
    }
  }, [isAdminLoggedIn]);

  // Scroll Animations Logic
  useEffect(() => {
    // Only init triggers when App is fully ready (Animations done + Data Loaded)
    if (appReady && !isAdminLoggedIn) {
      const timer = setTimeout(() => {
        // Cleanup previous triggers
        ScrollTrigger.getAll().forEach(t => t.kill());

        // Common config for fade in/out on scroll
        const triggerConfig = {
            start: 'top 85%',
            toggleActions: 'play none none none',
            once: true,  // kill the trigger after first fire — no more re-checks on scroll
        };

        // 1. Animate Text Containers (Staggered Children)
        const textContainers = document.querySelectorAll('.reveal-text');
        textContainers.forEach((container) => {
          const children = container.children;
          if (children.length > 0) {
            gsap.set(container, { opacity: 1, y: 0 }); // Ensure container is visible
            gsap.fromTo(children,
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 1.2,
                stagger: 0.15,
                ease: 'power4.out',
                scrollTrigger: {
                  trigger: container,
                  ...triggerConfig
                }
              }
            );
          } else {
            // Fallback for container itself
            gsap.fromTo(container,
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 1.2,
                ease: 'power4.out',
                scrollTrigger: {
                  trigger: container,
                  ...triggerConfig
                }
              }
            );
          }
        });

        // 2. Animate Cards/Containers (Staggered)
        const cardContainers = document.querySelectorAll('.reveal-cards-container');
        cardContainers.forEach((container) => {
           const cards = container.querySelectorAll('.reveal-card');
           if (cards.length > 0) {
             gsap.set(container, { opacity: 1, y: 0 }); // Ensure container is visible
             gsap.fromTo(cards, 
               { y: 50, opacity: 0 },
               {
                 y: 0, 
                 opacity: 1, 
                 duration: 1, 
                 stagger: 0.2, 
                 ease: 'power3.out',
                 scrollTrigger: {
                   trigger: container,
                   ...triggerConfig
                 }
               }
             );
           }
        });

        // 3. Fallback for individual cards
        const individualCards = document.querySelectorAll('.reveal-card:not(.reveal-cards-container .reveal-card)');
        individualCards.forEach((card) => {
           gsap.fromTo(card,
             { y: 50, opacity: 0 },
             {
               y: 0,
               opacity: 1,
               duration: 1,
               ease: 'power3.out',
               scrollTrigger: {
                 trigger: card,
                 ...triggerConfig
               }
             }
           );
        });

        // 4. Special Animation for Home Title (Blur Text Effect)
        const titleChars = document.querySelectorAll('.title-char');
        if (titleChars.length > 0) {
            // Animate IN (Blur -> Clear, Slide Up)
            gsap.to(titleChars, {
                opacity: 1,
                filter: 'blur(0px)',
                y: 0,
                duration: 1.2,
                stagger: 0.05,
                ease: "power3.out",
                delay: 0.2
            });

            // Animate OUT on Scroll (Fade out & Slide Up)
            const titleContainer = document.querySelector('.reveal-home-title');
            if (titleContainer) {
                gsap.to(titleContainer, {
                    opacity: 0,
                    y: -100,
                    filter: 'blur(10px)',
                    ease: "power1.in",
                    scrollTrigger: {
                        trigger: titleContainer,
                        start: "top top", 
                        end: "bottom top", 
                        scrub: true
                    }
                });
            }
        }

        // 5. Reveal Exit Only (For other elements that might need just exit anim)
        const exitOnlyElements = document.querySelectorAll('.reveal-exit-only');
        exitOnlyElements.forEach((element) => {
            gsap.to(element, {
               opacity: 0,
               y: -50,
               ease: 'none',
               scrollTrigger: {
                  trigger: element,
                  start: 'top top',
                  end: 'bottom top', 
                  scrub: true,
               }
            });
        });

        // Social Icons animation
        if (fixedSocialsRef.current) {
          const contactSection = document.getElementById('contact');
          if (contactSection) {
            gsap.set(fixedSocialsRef.current, { opacity: 1, y: 0 });
            gsap.to(fixedSocialsRef.current, {
              opacity: 0,
              y: 50,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: contactSection,
                start: 'top bottom-=200px',
                end: 'top center',
                scrub: true,
              }
            });
          }
        }

        ScrollTrigger.refresh();
      }, 300);

      return () => clearTimeout(timer);
    }
    
    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [appReady, isAdminLoggedIn]); // Depend on appReady instead of loading

  // Handle ScrollTrigger refresh when modals close
  useEffect(() => {
      if (!selectedProject && !showTerminal && !showLogin) {
          setTimeout(() => ScrollTrigger.refresh(), 100);
      }
  }, [selectedProject, showTerminal, showLogin]);

  const handleRequestAuth = () => {
    setShowTerminal(false);
    setShowLogin(true);
  };

  const handleLoginSuccess = () => {
    setShowLogin(false);
    setIsAdminLoggedIn(true);
  };

  const handleCloseProject = () => {
    setSelectedProject(null);
  };

  return (
    <div className="text-offwhite font-sans selection:bg-midnight selection:text-white relative min-h-screen bg-black overflow-x-hidden">
      
      {/* Background Layer */}
      <div className="fixed inset-0 z-0 bg-black w-full h-full pointer-events-none"></div>

      {/* Loading Screen - Always rendered, hidden via opacity when done */}
      {!appReady && (
        <div ref={welcomeScreenRef} className="fixed inset-0 bg-black flex flex-col items-center justify-center z-[60]">
            
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-900/10 blur-[120px] rounded-full"></div>
            </div>

            <div className="relative z-10 flex flex-col items-center">
                {/* Icons Row */}
                <div className="flex gap-8 mb-10">
                    <div className="welcome-icon w-14 h-14 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center text-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.15)] relative">
                        <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full"></div>
                        <Code size={24} className="relative z-10" />
                    </div>
                    <div className="welcome-icon w-14 h-14 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.15)] relative">
                         <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full"></div>
                        <User size={24} className="relative z-10" />
                    </div>
                    <div className="welcome-icon w-14 h-14 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center text-white shadow-[0_0_20px_rgba(255,255,255,0.1)] relative">
                        <div className="absolute inset-0 bg-white/10 blur-xl rounded-full"></div>
                        <Github size={24} className="relative z-10" />
                    </div>
                </div>

                {/* Text */}
                <div className="text-center mb-10 space-y-3">
                    <h2 className="welcome-text text-3xl md:text-4xl font-bold text-white tracking-tight">
                        Welcome To My
                    </h2>
                    <h1 className="welcome-text text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-violet-400 to-blue-500 pb-4 tracking-tight drop-shadow-2xl">
                        Portfolio Website
                    </h1>
                </div>

                {/* URL Badge */}
                <div className="welcome-text inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-16 hover:bg-white/10 transition-colors">
                    <Globe size={16} className="text-purple-400 animate-pulse" />
                    <span className="text-sm font-mono text-purple-100/90 tracking-widest">ryxvoid.xyz</span>
                </div>

                {/* Loading Bar */}
                <div className="w-64 h-1 bg-gray-900 rounded-full overflow-hidden">
                    <div className="welcome-progress h-full bg-gradient-to-r from-purple-600 via-blue-500 to-purple-600 w-0"></div>
                </div>
                
                {/* Status Text for long loads */}
                <div className="h-6 mt-4">
                    {introFinished && dataLoading && (
                        <p className="text-xs text-gray-500 font-mono animate-pulse">Establishing Connection...</p>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Admin Panel */}
      {appReady && isAdminLoggedIn && (
        <div className="fixed inset-0 z-[60] bg-[#020005] text-offwhite flex flex-col overflow-hidden">
            {/* Admin Header */}
            <div className="h-16 shrink-0 bg-[#0a0a0a] border-b border-white/5 flex items-center justify-between px-6 z-20 shadow-xl shadow-black/20">
                <div className="flex items-center gap-3">
                     <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-900/30">
                         <Shield size={16} className="text-white"/>
                     </div>
                     <span className="font-bold text-white text-lg tracking-tight">Admin<span className="text-purple-400">OS</span></span>
                </div>
                <button 
                    onClick={() => { fetch('/api/auth/logout', { method: 'POST' }).catch(() => {}); setIsAdminLoggedIn(false); }} 
                    className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 rounded-lg text-sm font-bold hover:bg-red-500 hover:text-white transition-all duration-300 border border-red-500/20"
                >
                    <LogOut size={16} /> Logout
                </button>
            </div>
            
            {/* Admin Main Body */}
            <div className="flex-1 overflow-hidden p-4 md:p-6 relative">
                 <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-900/5 blur-[150px] pointer-events-none rounded-full"></div>
                 <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/5 blur-[150px] pointer-events-none rounded-full"></div>
                 <AdminPanel />
            </div>
        </div>
      )}

      {/* Main App Content */}
      {!isAdminLoggedIn && (
        <div className={`relative z-10 transition-opacity duration-500 ${appReady ? 'opacity-100' : 'opacity-0'}`}>
            <Navbar 
              onTriggerTerminal={() => setShowTerminal(true)}
              onNavigate={() => setSelectedProject(null)}
            />

            <main className="w-full pb-12">
            <HomeSection />
            <AboutSection />
            <SkillsEducationSection />
            <section id="workflow">
                <Workflow />
            </section>
            <Showcase onProjectSelect={setSelectedProject} />
            <AchievementsGallery />
            <ContactGuestbookSection />
            </main>

            {/* Fixed Social Icons */}
            <div 
              ref={fixedSocialsRef} 
              className="fixed bottom-12 right-12 z-20 hidden md:flex flex-col items-center gap-6"
            >
                {home.githubUrl && <SocialIcon href={home.githubUrl} icon={<Github size={20} />} />}
                {home.linkedinUrl && <SocialIcon href={home.linkedinUrl} icon={<Linkedin size={20} />} />}
                {home.instagramUrl && <SocialIcon href={home.instagramUrl} icon={<Instagram size={20} />} />}
                {home.htbUrl && <SocialIcon href={home.htbUrl} icon={<Shield size={20} />} />}
                {home.thmUrl && <SocialIcon href={home.thmUrl} icon={<TerminalIcon size={20} />} />}
                <div className="w-[1px] h-12 bg-gradient-to-b from-gray-800 to-transparent"></div>
            </div>
        </div>
      )}

      {/* Modals */}
      {selectedProject && (
        <ProjectDetailView 
          project={selectedProject} 
          onBack={handleCloseProject} 
        />
      )}

      {showLogin && (
        <AdminLogin 
          onLogin={handleLoginSuccess}
          onCancel={() => setShowLogin(false)}
        />
      )}

      {showTerminal && (
        <TerminalModal 
          onClose={() => setShowTerminal(false)} 
          onRequestAuth={handleRequestAuth}
        />
      )}
    </div>
  );
}
