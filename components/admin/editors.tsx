import React from 'react';
import { SiteContent } from '../../types';
import { ImageField, ListEditor, LongText, PageTitle, Select, Tags, Text, newId } from './ui';

export interface EditorProps {
  content: SiteContent;
  update: <K extends keyof SiteContent>(section: K, value: SiteContent[K]) => void;
}

// Must match ICON_MAP in Pages.tsx
const ICONS = ['Activity', 'Award', 'Box', 'Briefcase', 'Code', 'Cpu', 'Database', 'FileText', 'Globe', 'Layers', 'Layout', 'Monitor', 'PenTool', 'Server', 'Shield', 'Smartphone', 'Terminal', 'User', 'Zap'];
const grid = 'grid gap-5 md:grid-cols-2';

export const HomeEditor: React.FC<EditorProps> = ({ content: { home }, update }) => {
  const set = (key: keyof typeof home) => (value: any) => update('home', { ...home, [key]: value });
  return (
    <>
      <PageTitle title="Home" note="The first thing recruiters see, plus the links used across the site." />
      <div className="space-y-8">
        <div className={grid}>
          <Text label="Name or headline" value={home.titleLine1} onChange={set('titleLine1')} />
          <Text label="Role line" value={home.role} onChange={set('role')} />
          <Text label="Availability badge" value={home.badge} onChange={set('badge')} />
          <Text label="CV link" value={home.resumeUrl} onChange={set('resumeUrl')} />
          <ImageField label="Logo" value={home.logoUrl} onChange={set('logoUrl')} />
          <Text label="Contact email" type="email" value={home.emailAddress} onChange={set('emailAddress')} />
        </div>
        <LongText label="Introduction" value={home.description} onChange={set('description')} rows={3} />
        <Tags label="Rotating titles" tags={home.dynamicTitles} onChange={set('dynamicTitles')} />
        <div className={grid}>
          <Text label="GitHub" value={home.githubUrl} onChange={set('githubUrl')} />
          <Text label="LinkedIn" value={home.linkedinUrl} onChange={set('linkedinUrl')} />
          <Text label="Hack The Box" value={home.htbUrl} onChange={set('htbUrl')} />
          <Text label="TryHackMe" value={home.thmUrl} onChange={set('thmUrl')} />
          <Text label="Instagram" value={home.instagramUrl} onChange={set('instagramUrl')} hint="Leave empty to hide it." />
        </div>
      </div>
    </>
  );
};

export const AboutEditor: React.FC<EditorProps> = ({ content: { about }, update }) => {
  const set = (key: keyof typeof about) => (value: any) => update('about', { ...about, [key]: value });
  const setStat = (i: number, change: object) => set('stats')(about.stats.map((s, x) => (x === i ? { ...s, ...change } : s)));
  return (
    <>
      <PageTitle title="About" />
      <div className="space-y-8">
        <div className={grid}>
          <Text label="Display name" value={about.title} onChange={set('title')} />
          <Text label="Handle" value={about.handle} onChange={set('handle')} />
          <ImageField label="Photo" value={about.avatarUrl} onChange={set('avatarUrl')} />
          <Text label="Status" value={about.status} onChange={set('status')} />
          <Text label="Availability" value={about.availability} onChange={set('availability')} />
          <Text label="Current focus" value={about.currentFocus} onChange={set('currentFocus')} />
        </div>
        <LongText label="Biography" value={about.bio} onChange={set('bio')} rows={9} />
        <Text label="Quote" value={about.quote} onChange={set('quote')} />
        <div className="grid gap-4 md:grid-cols-3">
          {about.stats.map((stat, i) => (
            <fieldset key={i} className="border border-ink-line rounded-lg p-4 space-y-3">
              <legend className="px-1 text-sm font-semibold">Fact {i + 1}</legend>
              <Text label="Label" value={stat.label} onChange={(label) => setStat(i, { label })} />
              <Text label="Value" value={stat.value} onChange={(value) => setStat(i, { value })} />
              <Text label="Detail" value={stat.sub} onChange={(sub) => setStat(i, { sub })} />
            </fieldset>
          ))}
        </div>
      </div>
    </>
  );
};

export const SkillsEditor: React.FC<EditorProps> = ({ content, update }) => (
  <ListEditor columns title="Skills" addLabel="Add skill" items={content.skills} onChange={(v) => update('skills', v)} name={(s) => s.name}
    create={() => ({ id: newId(), name: '', iconName: 'Code', color: 'text-white', bg: 'bg-white/10' })}>
    {(s, set) => (
      <div className="grid grid-cols-2 gap-3">
        <Text label="Name" value={s.name} onChange={(name) => set({ name })} />
        <Select label="Icon" value={s.iconName} options={ICONS} onChange={(iconName) => set({ iconName })} />
      </div>
    )}
  </ListEditor>
);

export const ServicesEditor: React.FC<EditorProps> = ({ content, update }) => (
  <ListEditor title="Expertise" addLabel="Add area" items={content.services} onChange={(v) => update('services', v)} name={(s) => s.title}
    create={() => ({ id: newId(), title: '', description: '', iconName: 'Layers' })}>
    {(s, set) => (
      <div className="space-y-4">
        <div className={grid}>
          <Text label="Title" value={s.title} onChange={(title) => set({ title })} />
          <Select label="Icon" value={s.iconName} options={ICONS} onChange={(iconName) => set({ iconName })} />
        </div>
        <LongText label="Description" value={s.description} onChange={(description) => set({ description })} rows={2} />
      </div>
    )}
  </ListEditor>
);

export const AchievementsEditor: React.FC<EditorProps> = ({ content, update }) => (
  <ListEditor columns title="Achievements" addLabel="Add achievement" items={content.achievements} onChange={(v) => update('achievements', v)} name={(a) => a.label}
    note="Shown under Labs & CTFs, grouped by platform: HTB for Hack The Box machines, THM for TryHackMe rooms, CTF for competitions.  There is no machine name field on purpose: HTB allows showing that you completed an active machine, not details about it."
    create={() => ({ id: newId(), imageUrl: '', label: 'Machine Completed', platform: 'HTB' as const, date: new Date().toISOString().slice(0, 10) })}>
    {(a, set) => (
      <div className="space-y-4">
        {a.imageUrl && <img src={a.imageUrl} alt="" className="w-full h-36 object-cover rounded" />}
        <ImageField label="Screenshot" value={a.imageUrl} onChange={(imageUrl) => set({ imageUrl })} />
        <Text label="Label" value={a.label} onChange={(label) => set({ label })} />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Platform" value={a.platform} options={['HTB', 'THM', 'CTF', 'Other']} onChange={(platform) => set({ platform: platform as typeof a.platform })} />
          <Text label="Date" type="date" value={a.date} onChange={(date) => set({ date })} />
        </div>
      </div>
    )}
  </ListEditor>
);

export const ExperienceEditor: React.FC<EditorProps> = ({ content, update }) => (
  <ListEditor title="Experience" addLabel="Add role" items={content.experience} onChange={(v) => update('experience', v)} name={(e) => [e.role, e.company].filter(Boolean).join(', ')}
    create={() => ({ id: newId(), year: '', role: '', company: '', description: '', tech: [], logo: '' })}>
    {(e, set) => (
      <div className="space-y-4">
        <div className={grid}>
          <Text label="Role" value={e.role} onChange={(role) => set({ role })} />
          <Text label="Company" value={e.company} onChange={(company) => set({ company })} />
          <Text label="Dates" value={e.year} onChange={(year) => set({ year })} placeholder="Mar 2026 - Jun 2026" />
          <ImageField label="Logo" value={e.logo} onChange={(logo) => set({ logo })} hint="An image, or up to 3 initials." />
        </div>
        <LongText label="What you did" value={e.description} onChange={(description) => set({ description })} rows={4} />
        <Tags label="Skills used" tags={e.tech} onChange={(tech) => set({ tech })} />
      </div>
    )}
  </ListEditor>
);

export const EducationEditor: React.FC<EditorProps> = ({ content, update }) => (
  <ListEditor title="Education" addLabel="Add education" items={content.education} onChange={(v) => update('education', v)} name={(e) => e.title}
    create={() => ({ id: newId(), year: '', title: '', institution: '', color: 'blue', status: 'Ongoing' })}>
    {(e, set) => (
      <div className={grid}>
        <Text label="Qualification" value={e.title} onChange={(title) => set({ title })} />
        <Text label="Institution" value={e.institution} onChange={(institution) => set({ institution })} />
        <Text label="Dates" value={e.year} onChange={(year) => set({ year })} />
        <Select label="Status" value={e.status || 'Completed'} options={['Completed', 'Ongoing']} onChange={(status) => set({ status })} />
      </div>
    )}
  </ListEditor>
);
