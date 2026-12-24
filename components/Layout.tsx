
import React, { useState, useEffect, useRef } from 'react';
import { NAV_ITEMS } from '../types';
import { Menu, X, Terminal, ChevronRight, Download } from 'lucide-react';
import { gsap } from 'gsap';
import { useData } from './DataContext';
import { motion } from 'framer-motion';

interface NavbarProps {
  onTriggerTerminal: () => void;
  onNavigate?: () => void;
}

// Logo Component with Easter Egg
const Logo: React.FC<{ onClick: () => void; url?: string }> = ({ onClick, url }) => (
  <button 
    onClick={onClick}
    className="relative group w-12 h-12 flex items-center justify-center bg-white/5 border border-white/10 rounded-xl hover:bg-purple-500/20 hover:border-purple-500/50 transition-all duration-300 overflow-hidden shadow-lg shadow-purple-900/10"
    aria-label="Logo"
  >
    {url ? (
        <img src={url} alt="Logo" className="w-full h-full object-cover" />
    ) : (
        <>
            <Terminal size={24} className="text-white group-hover:text-purple-400 transition-colors" />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-purple-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </>
    )}
  </button>
);

// Hacker Text Link Component
const HackerLink: React.FC<{
  label: string;
  href: string;
  isActive: boolean;
  onClick: (e: React.MouseEvent) => void;
}> = ({ label, href, isActive, onClick }) => {
  const [displayText, setDisplayText] = useState(label);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*';
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const iterationRef = useRef(0);

  // Keep displayText in sync if label prop changes
  useEffect(() => {
    setDisplayText(label);
  }, [label]);

  const handleMouseEnter = () => {
    // Clear any in-progress animation
    if (intervalRef.current) clearInterval(intervalRef.current);
    iterationRef.current = 0;

    intervalRef.current = setInterval(() => {
      const it = iterationRef.current;
      setDisplayText(
        label
          .split('')
          .map((letter, index) => {
            if (index < it) return letter;
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );

      iterationRef.current += 1 / 3;

      if (iterationRef.current >= label.length) {
        clearInterval(intervalRef.current!);
        setDisplayText(label); // lock in real text
      }
    }, 30);
  };

  const handleMouseLeave = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setDisplayText(label); // always reset to real text on leave
  };

  // Cleanup on unmount
  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  return (
    <a
      href={href}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative px-4 py-2 font-mono text-sm tracking-wider transition-colors duration-300 flex items-center justify-center
        ${isActive ? 'text-white active-hacker-link' : 'text-gray-400 hover:text-white'}
      `}
    >
      <span className="relative z-10">{displayText}</span>
      
      {isActive && (
        <>
          {/* Subtle background glow */}
          <div className="absolute inset-0 bg-purple-500/5 rounded-md -z-10 animate-pulse-slow"></div>

          {/* Corner elements for active link */}
          <div className="hacker-corner hacker-corner-tl"></div>
          <div className="hacker-corner hacker-corner-tr"></div>
          <div className="hacker-corner hacker-corner-bl"></div>
          <div className="hacker-corner hacker-corner-br"></div>
        </>
      )}
    </a>
  );
};

export const Navbar: React.FC<NavbarProps> = ({ onTriggerTerminal, onNavigate }) => {
  const { home } = useData();
  const [logoClicks, setLogoClicks] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Easter Egg Logic
  useEffect(() => {
    if (logoClicks === 3) {
      onTriggerTerminal();
      setLogoClicks(0);
    }
    const timer = setTimeout(() => {
      if (logoClicks > 0) setLogoClicks(0);
    }, 2000);
    return () => clearTimeout(timer);
  }, [logoClicks, onTriggerTerminal]);

  // Scroll Handler (Progress + Active Section + Navbar Style)
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop || document.body.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = totalScroll / windowHeight;
      setScrollProgress(scroll);
      
      // Update scrolled state only if changed to prevent re-renders
      const isScrolled = totalScroll > 50;
      setScrolled(prev => prev !== isScrolled ? isScrolled : prev);

      // --- SCROLL SPY LOGIC ---
      
      // 1. Check if we are at the very bottom of the page
      const isAtBottom = (window.innerHeight + Math.ceil(totalScroll)) >= document.body.offsetHeight - 10;
      if (isAtBottom) {
        // Force the last item to be active if at bottom
        setActiveSection(prev => prev !== NAV_ITEMS[NAV_ITEMS.length - 1].id ? NAV_ITEMS[NAV_ITEMS.length - 1].id : prev);
        return;
      }

      // 2. Standard Intersection Logic
      const offset = 180; 
      
      let currentActive = 'home';
      
      for (const item of NAV_ITEMS) {
        const section = document.getElementById(item.id);
        if (section) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= offset && rect.bottom > offset) {
            currentActive = item.id;
          }
        }
      }
      
      setActiveSection(prev => prev !== currentActive ? currentActive : prev);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); 
    return () => window.removeEventListener('scroll', handleScroll);
  }, []); 

  const handleNavClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      setMobileMenuOpen(false);
      if(onNavigate) onNavigate();
    }
  };

  return (
    <>
      <style>{`
        /* The \`active-hacker-link\` itself remains a relative container */
        .active-hacker-link {
          position: relative; /* Ensure child absolute positioning works */
          border: 1px solid rgba(139, 92, 246, 0.2); /* Subtle inner border for base */
          border-radius: 8px; /* Match potential internal rounded corners */
        }

        /* Common style for all corner elements */
        .hacker-corner {
          position: absolute;
          width: 20px; /* Increased length of the line segments */
          height: 20px; /* Increased length of the line segments */
          border-color: #8b5cf6; /* purple-500 */
          border-style: solid;
          z-index: 1; /* Above background glow, below text */
          pointer-events: none; /* Do not interfere with mouse events */
          box-shadow: 0 0 14px rgba(139, 92, 246, 0.6); /* Stronger glow for the lines */
        }

        /* Specific styles for each corner */
        .hacker-corner-tl {
          top: -5px; /* Increased offset */
          left: -5px; /* Increased offset */
          border-width: 2px 0 0 2px; /* Top and left borders */
          border-top-left-radius: 6px;
        }

        .hacker-corner-tr {
          top: -5px; /* Increased offset */
          right: -5px; /* Increased offset */
          border-width: 2px 2px 0 0; /* Top and right borders */
          border-top-right-radius: 6px;
        }

        .hacker-corner-bl {
          bottom: -5px; /* Increased offset */
          left: -5px; /* Increased offset */
          border-width: 0 0 2px 2px; /* Bottom and left borders */
          border-bottom-left-radius: 6px;
        }

        .hacker-corner-br {
          bottom: -5px; /* Increased offset */
          right: -5px; /* Increased offset */
          border-width: 0 2px 2px 0; /* Bottom and right borders */
          border-bottom-right-radius: 6px;
        }
      `}</style>

      <header 
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 border-b
          ${scrolled ? 'bg-[#0a0a0a] border-white/10 py-3' : 'bg-[#0a0a0a] border-transparent py-6'}
        `}
      >
        <div className="w-full px-6 md:px-12 flex items-center justify-between relative">
          
          {/* Logo Left */}
          <div className="flex items-center gap-5">
            <Logo onClick={() => setLogoClicks(c => c + 1)} url={home.logoUrl} />
            <div className="hidden md:flex flex-col justify-center">
              <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 tracking-tighter leading-none filter drop-shadow-lg">
                ryxvoid
              </p>
              <span className="text-[10px] font-bold text-purple-500 tracking-[0.35em] leading-tight ml-0.5 mt-1">
                PORTFOLIO
              </span>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <HackerLink 
                key={item.id}
                label={item.label.toUpperCase()}
                href={`#${item.id}`}
                isActive={activeSection === item.id}
                onClick={(e) => handleNavClick(e, item.id)}
              />
            ))}
            {home.resumeUrl && home.resumeUrl !== '#' && (
              <a
                href={home.resumeUrl}
                download
                className="ml-3 flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-widest text-white hover:bg-purple-500/20 hover:border-purple-500/50 transition-all duration-300"
              >
                <Download size={14} /> CV
              </a>
            )}
          </nav>

          {/* Mobile Toggle */}
          <button 
            aria-label="Open menu"
            className="md:hidden text-white p-2"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={24} />
          </button>
        </div>

        {/* Scroll Progress Line */}
        <div className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-purple-600 via-blue-500 to-purple-600 transition-all duration-100 ease-out" style={{ width: `${scrollProgress * 100}%` }}></div>
      </header>

      {/* Mobile Menu Overlay */}
      <div 
        className={`fixed inset-0 z-[60] bg-black/95 backdrop-blur-xl transition-all duration-500 flex flex-col justify-center items-center
          ${mobileMenuOpen ? 'opacity-100 pointer-events-auto visible' : 'opacity-0 pointer-events-none invisible'}
        `}
      >
        <button 
          aria-label="Close menu"
          className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors"
          onClick={() => setMobileMenuOpen(false)}
        >
          <X size={32} />
        </button>

        <nav className="flex flex-col gap-6 text-center">
          {NAV_ITEMS.map((item, idx) => (
            <a 
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleNavClick(e, item.id)}
              className={`text-3xl font-black tracking-tighter transition-all duration-300 flex items-center justify-center gap-2 group
                ${activeSection === item.id ? 'text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500 scale-110' : 'text-gray-500 hover:text-white'}
              `}
              style={{ transitionDelay: `${idx * 50}ms` }}
            >
               {activeSection === item.id && <ChevronRight className="text-purple-500" size={24} />}
               {item.label}
            </a>
          ))}
        </nav>

        {home.resumeUrl && home.resumeUrl !== '#' && (
          <a
            href={home.resumeUrl}
            download
            onClick={() => setMobileMenuOpen(false)}
            className="mt-10 flex items-center gap-2 px-6 py-3 rounded-lg bg-white/5 border border-white/10 text-sm font-bold uppercase tracking-widest text-white hover:bg-purple-500/20 hover:border-purple-500/50 transition-all duration-300"
          >
            <Download size={16} /> Download CV
          </a>
        )}

        <div className="absolute bottom-12 left-0 w-full text-center">
             <p className="text-gray-600 font-mono text-xs">RYXVOID /// {new Date().getFullYear()}</p>
        </div>
      </div>
    </>
  );
};

export const CipherTitle: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  // Start with the real text to avoid layout flash — scramble in on first view only
  const [displayText, setDisplayText] = useState(text);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*';
  const containerRef = useRef<HTMLHeadingElement>(null);
  // hasAnimated ensures the cipher runs exactly once, never re-triggers on scroll
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasAnimated.current) {
        hasAnimated.current = true;
        // Disconnect immediately — we never want this to fire again
        observer.disconnect();

        let iteration = 0;
        const interval = setInterval(() => {
          setDisplayText(
            text
              .split('')
              .map((letter, index) => {
                if (index < iteration) return letter;
                return chars[Math.floor(Math.random() * chars.length)];
              })
              .join('')
          );

          iteration += 0.5;

          if (iteration >= text.length) {
            clearInterval(interval);
            // Lock in the real text permanently
            setDisplayText(text);
          }
        }, 30);
      }
    }, { threshold: 0.1 });

    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  // text is stable — only run once on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`relative inline-block ${className?.includes('mb-') ? '' : 'mb-16'}`}>
      <h2 ref={containerRef} className={`${className || 'text-3xl md:text-5xl font-black text-white'} font-mono flex items-center gap-3 md:gap-4`}>
        <span className="text-purple-500 text-3xl md:text-5xl">&gt;_</span>
        <span className="break-all">{displayText}</span>
        <span className="animate-pulse text-blue-500 ml-1">_</span>
      </h2>
      <motion.div
        initial={{ width: 0 }}
        whileInView={{ width: '100%' }}
        viewport={{ once: true }}
        transition={{ duration: 1.5, ease: 'circOut' }}
        className="h-[2px] bg-gradient-to-r from-purple-500 to-transparent absolute bottom-2 left-0"
      />
    </div>
  );
};
