import React, { useState } from 'react';

// Drag to reorder with a mouse. The arrow buttons do the same for keyboards and
// touch screens. Only the handle starts a drag, so text stays selectable.
export function useDrag<T>(items: T[], onChange: (items: T[]) => void) {
  const [from, setFrom] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const end = () => { setFrom(null); setOver(null); };

  return {
    handle: (i: number) => ({
      draggable: true,
      onDragStart: (e: React.DragEvent<HTMLElement>) => {
        setFrom(i);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', '');
        const row = e.currentTarget.closest('li');
        if (row) e.dataTransfer.setDragImage(row, 20, 20);
      },
      onDragEnd: end,
    }),
    row: (i: number) => ({
      onDragOver: (e: React.DragEvent) => { if (from !== null) { e.preventDefault(); if (over !== i) setOver(i); } },
      onDrop: (e: React.DragEvent) => {
        if (from === null) return;
        e.preventDefault();
        const next = [...items];
        const [moved] = next.splice(from, 1);
        next.splice(i, 0, moved);
        end();
        if (from !== i) onChange(next);
      },
    }),
    look: (i: number) => (from === i ? 'opacity-40' : over === i && from !== null ? (from > i ? 'shadow-[0_-3px_0_#8b5cf6]' : 'shadow-[0_3px_0_#8b5cf6]') : ''),
  };
}
