import React from 'react';
import { Project } from '../types';
import { itemPath } from '../shared/item-path.mjs';

// A real link, so it can be opened in a new tab, copied and found by Google,
// while a plain click still opens the item in place.
export const cardLink = (item: Project, open: (item: Project) => void) => ({
  href: itemPath(item),
  onClick: (e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open(item);
  },
});
