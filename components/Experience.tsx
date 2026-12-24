import React from 'react';
import { ExperienceItem } from '../types';
import { useData } from './DataContext';
import { SectionTitle } from './Layout';

// When a role ended, from text such as "Mar 2026 - Jun 2026" or "2025 – Present".
function endOf(years: string) {
  const end = years.split(/[-–—]/).pop()?.trim() || '';
  if (/present|now|current|ongoing/i.test(end)) return Infinity;
  return new Date(/^\d{4}$/.test(end) ? `Dec 1 ${end}` : `1 ${end}`).getTime() || 0;
}
const isImage = (logo?: string) => /^(https?:|\/|data:)/.test(logo || '');

const Logo: React.FC<{ item: ExperienceItem }> = ({ item }) => (
  <span className="w-14 h-14 shrink-0 rounded-xl overflow-hidden bg-[#1d1828] grid place-items-center font-display font-bold text-white">
    {isImage(item.logo) ? <img src={item.logo} alt="" loading="lazy" className="w-full h-full object-cover" /> : item.logo || item.company.slice(0, 2)}
  </span>
);

export const Experience: React.FC = () => {
  const { experience } = useData();
  if (!experience.length) return null;
  const newestFirst = [...experience].sort((a, b) => (endOf(b.year) === endOf(a.year) ? 0 : endOf(b.year) - endOf(a.year)));
  return (
    <section id="experience" className="py-24 md:py-32 bg-black">
      <div className="w-[90%] max-w-7xl mx-auto">
        <SectionTitle title="Experience" note="Where I've practised offensive security, most recent first." />
        <ol className="relative">
          {newestFirst.map((item, i) => (
            <li key={item.id} className="relative grid md:grid-cols-[13rem_1fr] gap-x-16 gap-y-4 pl-8 md:pl-0 pb-16 last:pb-0 reveal-card">
              <span aria-hidden="true" className={`absolute left-0 md:left-[15rem] top-2 bottom-0 w-px ${i === newestFirst.length - 1 ? 'bg-gradient-to-b from-white/20 to-transparent' : 'bg-white/20'}`} />
              <span aria-hidden="true" className={`absolute left-0 md:left-[15rem] top-2 -translate-x-1/2 w-3.5 h-3.5 rounded-full ring-4 ring-black ${i === 0 ? 'bg-midnight' : 'bg-white/50'}`} />
              <p className="text-gray-400 font-medium md:text-right md:pt-0.5">{item.year}</p>
              <div className="md:pl-4">
                <div className="flex items-center gap-4">
                  <Logo item={item} />
                  <div>
                    <h3 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-white leading-tight">{item.role}</h3>
                    <p className="text-lg text-[#a98bff] font-medium">{item.company}</p>
                  </div>
                </div>
                <p className="mt-5 text-lg leading-relaxed text-gray-300 max-w-[68ch]">{item.description}</p>
                {item.tech.length > 0 && <p className="mt-4 text-gray-400">{item.tech.join(', ')}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
