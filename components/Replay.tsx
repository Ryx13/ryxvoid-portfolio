import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Plays a terminal session back. Lines that start with "$ " are typed; the rest
// appear as output. Every line is laid out from the start, so nothing jumps.
export const Replay: React.FC<{ script: string; caption?: string }> = ({ script, caption }) => {
  const lines = useMemo(() => script.replace(/\s+$/, '').split('\n'), [script]);
  const [shown, setShown] = useState(0); // finished lines
  const [typed, setTyped] = useState(0); // letters of the line being typed
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const done = shown >= lines.length;

  useEffect(() => {
    if (still()) return setShown(lines.length);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setPlaying(true);
    }, { threshold: 0.35 });
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, [lines]);

  useEffect(() => {
    if (!playing || done) return;
    const line = lines[shown];
    const typing = line.startsWith('$ ') && typed < line.length;
    const wait = typing ? 38 : line.startsWith('── ') || line.startsWith('$ ') ? 550 : line.trim() ? 130 : 60;
    const timer = setTimeout(() => {
      if (typing) return setTyped(typed + 1);
      setShown(shown + 1);
      setTyped(0);
    }, wait);
    return () => clearTimeout(timer);
  }, [playing, done, shown, typed, lines]);

  const colour = (line: string) =>
    line.startsWith('$ ') ? 'text-white font-semibold' : line.startsWith('── ') ? 'text-[var(--accent,#a98bff)]' : /✓/.test(line) ? 'text-[#5fe3a1]' : /CRITICAL|🔴/.test(line) ? 'text-[#ff8f70]' : 'text-gray-300';

  return (
    <figure className="font-sans">
      <div ref={box} className="rounded-xl overflow-hidden bg-[#0e0c14] ring-1 ring-white/10">
        <div className="flex items-center justify-between pl-5 pr-2 py-2 border-b border-white/10 text-sm text-gray-400">
          <span>Terminal</span>
          <button type="button" onClick={() => { if (done) { setShown(0); setTyped(0); setPlaying(true); } else setShown(lines.length); }} className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-white/10 hover:text-white">
            {done ? <><RotateCcw size={14} /> Play again</> : 'Skip to the end'}
          </button>
        </div>
        <pre tabIndex={0} aria-label="Terminal session" className="p-5 overflow-x-auto font-mono text-[11px] sm:text-[13px] leading-[1.65]">
          {lines.map((line, i) => (
            <div key={i} className={`${colour(line)} ${i > shown || (i === shown && !line.startsWith('$ ')) ? 'opacity-0' : ''}`}>
              {i === shown && line.startsWith('$ ') ? <><span>{line.slice(0, typed)}</span><span className="inline-block w-[0.55em] h-[1.1em] align-text-bottom bg-white" /><span className="opacity-0">{line.slice(typed)}</span></> : line || ' '}
            </div>
          ))}
        </pre>
      </div>
      {caption && <figcaption className="mt-3 text-sm text-gray-400">{caption}</figcaption>}
    </figure>
  );
};
