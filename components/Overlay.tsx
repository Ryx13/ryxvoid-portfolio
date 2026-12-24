import React, { forwardRef, useEffect } from 'react';
import { ArrowLeft, X } from 'lucide-react';

// A full page laid over the home page, which stays where it was underneath.
export const Overlay = forwardRef<HTMLDivElement, { label: string; style?: React.CSSProperties; onScroll?: () => void; children: React.ReactNode }>(({ label, style, onScroll, children }, ref) => {
  useEffect(() => {
    const scrollY = window.scrollY;
    const { overflow, position, top, width } = document.body.style;
    Object.assign(document.body.style, { overflow: 'hidden', position: 'fixed', top: `-${scrollY}px`, width: '100%' });
    return () => {
      Object.assign(document.body.style, { overflow, position, top, width });
      window.scrollTo(0, scrollY);
    };
  }, []);
  return (
    <div ref={ref} role="main" aria-label={label} tabIndex={-1} style={style} onScroll={onScroll} className="fixed inset-0 z-[100] bg-black overflow-y-auto overflow-x-hidden animate-fade-in [animation-duration:250ms] outline-none">
      {children}
    </div>
  );
});

export const BackButton: React.FC<{ label: string; onClick: () => void; className?: string }> = ({ label, onClick, className = 'text-gray-400 hover:text-white' }) => (
  <button type="button" onClick={onClick} className={`inline-flex items-center gap-2 font-medium transition-colors ${className}`}><ArrowLeft size={20} /> {label}</button>
);

export const Lightbox: React.FC<{ url: string; alt?: string; onClose: () => void; children?: React.ReactNode }> = ({ url, alt = 'Full view', onClose, children }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-[120] bg-black/95 flex flex-col items-center justify-center gap-5 p-4" onClick={onClose}>
      <button type="button" autoFocus aria-label="Close" onClick={onClose} className="absolute top-6 right-6 p-2 text-white/70 hover:text-white"><X size={30} /></button>
      <img src={url} alt={alt} onClick={(e) => e.stopPropagation()} className="max-w-full max-h-[82vh] object-contain rounded-lg" />
      {children}
    </div>
  );
};
