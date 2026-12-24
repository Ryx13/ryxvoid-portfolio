import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Achievement } from '../types';
import { useData } from './DataContext';
import { SectionTitle } from './Layout';
import { Lightbox } from './Overlay';

const GROUPS: { platform: Achievement['platform']; title: string; one: string; many: string; colour: string }[] = [
  { platform: 'HTB', title: 'Hack The Box', one: 'machine', many: 'machines', colour: '#9fef00' },
  { platform: 'THM', title: 'TryHackMe', one: 'room', many: 'rooms', colour: '#ff6b7a' },
  { platform: 'CTF', title: 'Capture the flag', one: 'event', many: 'events', colour: '#ffb84d' },
  { platform: 'Other', title: 'Other labs', one: 'lab', many: 'labs', colour: '#a98bff' },
];
const when = (date?: string) => {
  const d = new Date(`${date}T12:00:00`);
  return !date || Number.isNaN(d.getTime()) ? date || '' : d.toLocaleDateString('en-ZA', { month: 'short', year: 'numeric' });
};

export const Labs: React.FC = () => {
  const { achievements } = useData();
  const [open, setOpen] = useState<number | null>(null);
  // Empty categories stay hidden, and appear with their first entry.
  const groups = GROUPS.map((g) => ({ ...g, list: achievements.filter((a) => a.platform === g.platform).sort((a, b) => (b.date || '').localeCompare(a.date || '')) })).filter((g) => g.list.length);
  const all = groups.flatMap((g) => g.list);
  const move = (by: number) => setOpen((i) => (i === null ? null : (i + by + all.length) % all.length));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  if (!all.length) return null;
  const current = open === null ? null : all[open];

  return (
    <section id="achievements" className="py-24 md:py-32 bg-black">
      <div className="w-[90%] max-w-7xl mx-auto">
        <SectionTitle title="Labs & CTFs" note="Machines, rooms and events I've completed. Write-ups for active machines stay private, as the platforms ask." />
        <div className="space-y-20">
          {groups.map((g) => (
            <div key={g.platform}>
              <div className="flex items-baseline gap-4 mb-7">
                <h3 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-white flex items-center gap-3"><span aria-hidden="true" className="w-3 h-3 rounded-sm" style={{ background: g.colour }} />{g.title}</h3>
                <p className="text-gray-400">{g.list.length} {g.list.length === 1 ? g.one : g.many}</p>
              </div>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {g.list.map((a) => (
                  <li key={a.id}>
                    <button type="button" onClick={() => setOpen(all.indexOf(a))} className="group block w-full text-left rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight">
                      <span className="block aspect-video rounded-xl overflow-hidden bg-[#15121c] ring-1 ring-white/10 group-hover:ring-2 group-hover:ring-midnight transition-shadow"><img src={a.imageUrl} alt="" loading="lazy" className="w-full h-full object-cover" /></span>
                      <span className="flex justify-between gap-4 mt-3"><span className="font-semibold text-white">{a.label}</span><span className="text-gray-400 shrink-0">{when(a.date)}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      {current && (
        <Lightbox url={current.imageUrl} alt={current.label} onClose={() => setOpen(null)}>
          <div className="flex items-center gap-6 text-white" onClick={(e) => e.stopPropagation()}>
            {all.length > 1 && <button type="button" aria-label="Previous" onClick={() => move(-1)} className="p-3 rounded-full bg-white/10 hover:bg-white/20"><ChevronLeft size={20} /></button>}
            <p>{[current.label, when(current.date)].filter(Boolean).join(', ')}</p>
            {all.length > 1 && <button type="button" aria-label="Next" onClick={() => move(1)} className="p-3 rounded-full bg-white/10 hover:bg-white/20"><ChevronRight size={20} /></button>}
          </div>
        </Lightbox>
      )}
    </section>
  );
};
