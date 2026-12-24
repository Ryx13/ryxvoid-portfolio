
import React, { useRef, useEffect } from 'react';
import { SectionTitle } from './Layout';
import SpotlightCard from './SpotlightCard';
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

export const Workflow: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Helper function to create standardized flow animations (Linear)
      const createFlow = (selector: string, start: {x: number, y: number}, end: {x: number, y: number}, duration: number, delay: number = 0) => {
        gsap.timeline({ repeat: -1, delay: delay, defaults: { ease: "none" } })
          .set(selector, { attr: { cx: start.x, cy: start.y }, opacity: 0 })
          .to(selector, { opacity: 1, duration: 0.5 }) // Slower fade in
          .to(selector, { attr: { cx: end.x, cy: end.y }, duration: duration }, "<")
          .to(selector, { opacity: 0, duration: 0.5 }, `>-0.5`); // Slower fade out
      };

      // Helper for Curved Paths (Feedback Loops)
      const createCurveFlow = (selector: string, pathData: string, duration: number, delay: number = 0) => {
        gsap.timeline({ repeat: -1, delay: delay, defaults: { ease: "none" } })
            .set(selector, { opacity: 0, motionPath: { path: pathData, start: 0, end: 0 } })
            .to(selector, { opacity: 1, duration: 0.5 })
            .to(selector, { 
                motionPath: {
                    path: pathData,
                    align: "self",
                    start: 0,
                    end: 1,
                },
                duration: duration
            }, "<")
            .to(selector, { opacity: 0, duration: 0.5 }, `>-0.5`);
      };

      // --- 1. SHORT HOPS (Duration: 2s) ---
      // Pre -> Info
      createFlow(".d-pre-info", {x: 130, y: 210}, {x: 160, y: 210}, 2, 0);
      // Info -> Vuln
      createFlow(".d-info-vuln", {x: 260, y: 210}, {x: 290, y: 210}, 2, 1);
      // Lateral -> POC
      createFlow(".d-lat-poc", {x: 650, y: 210}, {x: 680, y: 210}, 2, 0);
      // POC -> End
      createFlow(".d-poc-end", {x: 730, y: 240}, {x: 730, y: 270}, 2, 1);

      // --- 2. MEDIUM PATHS (Duration: 3s) ---
      // Vuln -> Post (Diagonal Up)
      createFlow(".d-vuln-post", {x: 390, y: 200}, {x: 420, y: 110}, 3, 0);
      // Vuln -> Exp (Diagonal Down)
      createFlow(".d-vuln-exp", {x: 390, y: 220}, {x: 420, y: 310}, 3, 1.5);
      // Post -> Lat (Diagonal Down)
      createFlow(".d-post-lat", {x: 520, y: 100}, {x: 550, y: 190}, 3, 0.5);
      // Exp -> Lat (Diagonal Up)
      createFlow(".d-exp-lat", {x: 520, y: 320}, {x: 550, y: 230}, 3, 2.0);

      // --- 3. LONG PATHS (Duration: 4s - 5s) ---
      // Vuln -> Lateral (Horizontal Long)
      createFlow(".d-vuln-lat", {x: 390, y: 210}, {x: 550, y: 210}, 4, 0);
      
      // Post <-> Exp (Vertical Long)
      createFlow(".d-post-exp-down", {x: 470, y: 110}, {x: 470, y: 310}, 4.5, 0);
      createFlow(".d-post-exp-up", {x: 470, y: 310}, {x: 470, y: 110}, 4.5, 2.25);

      // Direct: Post -> POC
      createFlow(".d-direct-post-poc", {x: 520, y: 80}, {x: 680, y: 180}, 5, 1);
      
      // Direct: Exp -> POC
      createFlow(".d-direct-exp-poc", {x: 520, y: 340}, {x: 680, y: 240}, 5, 3.5);

      // --- 4. CURVED FEEDBACK LOOPS ---
      // Feedback Top: Post -> Info
      createCurveFlow(".d-feedback-top", "M 420 80 Q 210 50 210 180", 6, 0);
      
      // Feedback Bottom: Exp -> Info
      createCurveFlow(".d-feedback-bottom", "M 420 340 Q 210 370 210 240", 6, 3);

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative py-24 md:py-32 bg-black">
      <div className="w-[90%] max-w-7xl mx-auto">
        <div className="reveal-text">
            <SectionTitle title="Operational Workflow" note="How I run an engagement, from scoping to the final report." />
        </div>
        
        <div className="reveal-card">
            <SpotlightCard className="w-full h-96 md:h-[500px] relative overflow-hidden rounded-xl bg-black/40 border border-white/10 flex items-center justify-center p-4 shadow-2xl" spotlightColor="rgba(139, 92, 246, 0.15)">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
            
            <div ref={containerRef} tabIndex={0} role="group" aria-label="Diagram of the engagement workflow" className="w-full h-full overflow-x-auto [&>svg]:min-w-[640px]">
                <svg className="w-full h-full relative z-10" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet">
                    <defs>
                        <filter id="glow-purple">
                        <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                        <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                        </filter>
                        <marker id="arrow-gray" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto-start-reverse" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L9,3 z" fill="#52525b" />
                        </marker>
                        <marker id="arrow-cyan" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto-start-reverse" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L9,3 z" fill="#06b6d4" />
                        </marker>
                        <marker id="arrow-magenta" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto-start-reverse" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L9,3 z" fill="#d946ef" />
                        </marker>
                        <marker id="arrow-purple" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto-start-reverse" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L9,3 z" fill="#8b5cf6" />
                        </marker>
                        <marker id="arrow-white" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto-start-reverse" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L9,3 z" fill="#e4e4e7" />
                        </marker>
                    </defs>
        
                    {/* Node 1: Pre-Engagement */}
                    <g transform="translate(30, 180)">
                        <rect width="100" height="60" rx="16" fill="#18181b" stroke="#52525b" strokeWidth="2" />
                        <foreignObject width="100" height="60" x="0" y="0">
                            <div className="flex flex-col items-center justify-center h-full text-[10px] text-gray-400 font-bold font-sans text-center leading-tight">
                            <span>Pre-<br/>Engagement</span>
                            </div>
                        </foreignObject>
                    </g>
        
                    {/* Arrow: Pre -> Info */}
                    <line x1="130" y1="210" x2="160" y2="210" stroke="#52525b" strokeWidth="1" markerEnd="url(#arrow-gray)" />
        
                    {/* Node 2: Info Gathering */}
                    <g transform="translate(160, 180)">
                        <rect width="100" height="60" rx="16" fill="#18181b" stroke="#3b82f6" strokeWidth="2" />
                        <foreignObject width="100" height="60" x="0" y="0">
                            <div className="flex flex-col items-center justify-center h-full text-[10px] text-blue-200 font-bold font-sans text-center leading-tight">
                            <span>Information<br/>Gathering</span>
                            </div>
                        </foreignObject>
                    </g>
        
                    {/* Core Diamond Connections */}
                    {/* Info -> Vuln */}
                    <line x1="260" y1="210" x2="290" y2="210" stroke="#3b82f6" strokeWidth="1" />
        
                    {/* Node 3: Vulnerability Assessment (Left Center) */}
                    <g transform="translate(290, 180)">
                        <rect width="100" height="60" rx="16" fill="#18181b" stroke="#8b5cf6" strokeWidth="2" />
                        <foreignObject width="100" height="60" x="0" y="0">
                            <div className="flex flex-col items-center justify-center h-full text-[10px] text-purple-200 font-bold font-sans text-center leading-tight">
                            <span>Vulnerability<br/>Assessment</span>
                            </div>
                        </foreignObject>
                    </g>
        
                    {/* Arrows from Vuln */}
                    <line x1="390" y1="200" x2="420" y2="110" stroke="#8b5cf6" strokeWidth="1" markerEnd="url(#arrow-purple)" /> {/* To Post-Ex */}
                    <line x1="390" y1="220" x2="420" y2="310" stroke="#8b5cf6" strokeWidth="1" markerEnd="url(#arrow-purple)" /> {/* To Exploit */}
                    
                    {/* Node 4: Post-Exploitation (Top) */}
                    <g transform="translate(420, 50)">
                        <rect width="100" height="60" rx="16" fill="#18181b" stroke="#06b6d4" strokeWidth="2" />
                        <foreignObject width="100" height="60" x="0" y="0">
                            <div className="flex flex-col items-center justify-center h-full text-[10px] text-cyan-200 font-bold font-sans text-center leading-tight">
                            <span>Post-<br/>Exploitation</span>
                            </div>
                        </foreignObject>
                    </g>
        
                    {/* Node 5: Exploitation (Bottom) */}
                    <g transform="translate(420, 310)">
                        <rect width="100" height="60" rx="16" fill="#18181b" stroke="#06b6d4" strokeWidth="2" />
                        <foreignObject width="100" height="60" x="0" y="0">
                            <div className="flex flex-col items-center justify-center h-full text-[10px] text-cyan-200 font-bold font-sans text-center leading-tight">
                            <span>Exploitation</span>
                            </div>
                        </foreignObject>
                    </g>
        
                    {/* Vertical Connection Post-Ex <-> Exploit */}
                    <line x1="470" y1="110" x2="470" y2="310" stroke="#06b6d4" strokeWidth="1" markerStart="url(#arrow-cyan)" markerEnd="url(#arrow-cyan)" />
        
                    {/* Feedback Loop: Post-Exploitation -> Information Gathering */}
                    <path d="M 420 80 Q 210 50 210 180" fill="none" stroke="#06b6d4" strokeWidth="1" strokeDasharray="4 2" markerEnd="url(#arrow-cyan)" opacity="0.6" />
        
                    {/* Feedback Loop: Exploitation -> Information Gathering */}
                    <path d="M 420 340 Q 210 370 210 240" fill="none" stroke="#06b6d4" strokeWidth="1" strokeDasharray="4 2" markerEnd="url(#arrow-cyan)" opacity="0.6" />
        
                    {/* Direct Path: Post-Exploitation -> Proof-of-Concept */}
                    <line x1="520" y1="80" x2="680" y2="180" stroke="#e4e4e7" strokeWidth="1" markerEnd="url(#arrow-white)" opacity="0.5" />
        
                    {/* Direct Path: Exploitation -> Proof-of-Concept */}
                    <line x1="520" y1="340" x2="680" y2="240" stroke="#e4e4e7" strokeWidth="1" markerEnd="url(#arrow-white)" opacity="0.5" />
        
                    {/* Arrows to Lateral */}
                    <line x1="520" y1="100" x2="550" y2="190" stroke="#06b6d4" strokeWidth="1" markerEnd="url(#arrow-cyan)" />
                    <line x1="520" y1="320" x2="550" y2="230" stroke="#06b6d4" strokeWidth="1" markerEnd="url(#arrow-cyan)" />
        
                    {/* Node 6: Lateral Movement (Right Center) */}
                    <g transform="translate(550, 180)">
                        <rect width="100" height="60" rx="16" fill="#18181b" stroke="#d946ef" strokeWidth="2" />
                        <foreignObject width="100" height="60" x="0" y="0">
                            <div className="flex flex-col items-center justify-center h-full text-[10px] text-fuchsia-200 font-bold font-sans text-center leading-tight">
                            <span>Lateral<br/>Movement</span>
                            </div>
                        </foreignObject>
                    </g>
        
                    {/* Horizontal Center Connection Vuln <-> Lateral */}
                    <line x1="390" y1="210" x2="550" y2="210" stroke="#d946ef" strokeWidth="1" strokeDasharray="4 2" markerStart="url(#arrow-magenta)" markerEnd="url(#arrow-magenta)" opacity="0.6"/>
        
                    {/* Arrow Lateral -> POC */}
                    <line x1="650" y1="210" x2="680" y2="210" stroke="#52525b" strokeWidth="1" strokeDasharray="2 2" />
        
                    {/* Node 7: Proof-of-Concept */}
                    <g transform="translate(680, 180)">
                        <rect width="100" height="60" rx="16" fill="#18181b" stroke="#e4e4e7" strokeWidth="2" />
                        <foreignObject width="100" height="60" x="0" y="0">
                            <div className="flex flex-col items-center justify-center h-full text-[10px] text-white font-bold font-sans text-center leading-tight">
                            <span>Proof-of-<br/>Concept</span>
                            </div>
                        </foreignObject>
                    </g>
        
                    {/* Arrow POC -> Post-Eng */}
                    <line x1="730" y1="240" x2="730" y2="270" stroke="#e4e4e7" strokeWidth="1" />
        
                    {/* Node 8: Post-Engagement */}
                    <g transform="translate(680, 270)">
                        <rect width="100" height="60" rx="16" fill="#18181b" stroke="#52525b" strokeWidth="2" />
                        <foreignObject width="100" height="60" x="0" y="0">
                            <div className="flex flex-col items-center justify-center h-full text-[10px] text-gray-400 font-bold font-sans text-center leading-tight">
                            <span>Post-<br/>Engagement</span>
                            </div>
                        </foreignObject>
                    </g>
        
                    {/* ANIMATED DOTS LAYER - Reduced Size (r=2.5) */}
                    <g className="workflow-dots" style={{ pointerEvents: 'none' }}>
                        <circle className="d-pre-info" r="2.5" fill="#52525b" filter="url(#glow-purple)" />
                        <circle className="d-info-vuln" r="2.5" fill="#3b82f6" filter="url(#glow-purple)" />
                        
                        <circle className="d-vuln-post" r="2.5" fill="#8b5cf6" filter="url(#glow-purple)" />
                        <circle className="d-vuln-exp" r="2.5" fill="#8b5cf6" filter="url(#glow-purple)" />
                        <circle className="d-vuln-lat" r="2.5" fill="#d946ef" filter="url(#glow-purple)" />
                        
                        <circle className="d-post-lat" r="2.5" fill="#06b6d4" filter="url(#glow-purple)" />
                        <circle className="d-exp-lat" r="2.5" fill="#06b6d4" filter="url(#glow-purple)" />
                        
                        <circle className="d-lat-poc" r="2.5" fill="#d946ef" filter="url(#glow-purple)" />
                        <circle className="d-poc-end" r="2.5" fill="#e4e4e7" filter="url(#glow-purple)" />
                        
                        <circle className="d-post-exp-down" r="2.5" fill="#06b6d4" filter="url(#glow-purple)" />
                        <circle className="d-post-exp-up" r="2.5" fill="#06b6d4" filter="url(#glow-purple)" />
                        
                        {/* NEW DOTS */}
                        <circle className="d-feedback-top" r="2.5" fill="#06b6d4" filter="url(#glow-purple)" />
                        <circle className="d-feedback-bottom" r="2.5" fill="#06b6d4" filter="url(#glow-purple)" />
                        <circle className="d-direct-post-poc" r="2.5" fill="#e4e4e7" filter="url(#glow-purple)" />
                        <circle className="d-direct-exp-poc" r="2.5" fill="#e4e4e7" filter="url(#glow-purple)" />
                    </g>
                </svg>
            </div>
            </SpotlightCard>
        </div>
      </div>
    </div>
  );
};
