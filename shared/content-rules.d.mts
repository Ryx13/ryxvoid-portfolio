import { Project } from '../types';
export function isPlaceholder(text?: string): boolean;
export function isUnfinished(item: Pick<Project, 'title'>): boolean;
export function firstSentences(text: string, max?: number): string;
export function summaryOf(item: Pick<Project, 'description' | 'contentBlocks'>): string;
