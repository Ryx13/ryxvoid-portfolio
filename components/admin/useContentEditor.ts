import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SiteContent } from '../../types';
import { api, ApiError } from './api';

const EMPTY: SiteContent = {
  home: { badge: '', titleLine1: '', dynamicTitles: [], role: '', description: '' },
  about: { title: '', bio: '', quote: '', stats: [] },
  skills: [], education: [], experience: [], services: [], achievements: [], items: [],
};
const SECTIONS = Object.keys(EMPTY) as (keyof SiteContent)[];

const changed = (a: SiteContent, b: SiteContent) =>
  SECTIONS.filter((s) => a[s] !== b[s] && JSON.stringify(a[s]) !== JSON.stringify(b[s]));

// Holds two copies of the content: what is saved, and what is being edited.
// Nothing is sent until save(), and only sections that changed are sent.
export function useContentEditor(onSignedOut: () => void) {
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [work, setWork] = useState<SiteContent | null>(null);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState<{ message: string; conflict: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const revision = useRef('');
  const busy = useRef(false);

  const accept = useCallback((content: Partial<SiteContent>, newRevision: string) => {
    const full = { ...EMPTY, ...content };
    revision.current = newRevision;
    setSaved(full);
    setWork(full);
    setSaveError(null);
  }, []);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const { content, revision: r } = await api('/api/admin/content');
      accept(content, r);
    } catch (err) {
      if ((err as ApiError).status === 401) onSignedOut();
      setLoadError((err as Error).message);
    }
  }, [accept, onSignedOut]);

  useEffect(() => { load(); }, [load]);

  const dirty = useMemo(() => (saved && work ? changed(saved, work) : []), [saved, work]);

  useEffect(() => {
    if (!dirty.length) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty.length]);

  // Pass `next` to change and save in one step (used by Publish).
  const save = async (next: SiteContent | null = work): Promise<boolean> => {
    if (!saved || !next || busy.current) return false;
    if (next !== work) setWork(next);
    const names = changed(saved, next);
    if (!names.length) return true;
    busy.current = true;
    setSaving(true);
    try {
      const sections = Object.fromEntries(names.map((n) => [n, next[n]]));
      const result = await api('/api/data/save', { sections, baseRevision: revision.current });
      revision.current = result.revision;
      setSaved(next);
      setSaveError(null);
      return true;
    } catch (err) {
      const { status, message } = err as ApiError;
      if (status === 401) onSignedOut();
      setSaveError({ message, conflict: status === 409 });
      return false;
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  const update = <K extends keyof SiteContent>(section: K, value: SiteContent[K]) =>
    setWork((w) => (w ? { ...w, [section]: value } : w));

  return {
    saved, work, dirty, saving, saveError, loadError,
    load, save, update, accept, setWork,
    discard: () => { setWork(saved); setSaveError(null); },
    getRevision: () => revision.current,
  };
}
