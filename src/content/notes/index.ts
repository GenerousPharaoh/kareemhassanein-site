import { fixOrRebuild } from './fix-or-rebuild-a-website';
import { googleAdsLeads } from './google-ads-leads-button-clicks';
import { newPatientsSource } from './new-patients-from-website-and-ads';
import type { Note } from './types';

export type { Block, Note } from './types';

/** Newest first. */
export const NOTES: Note[] = [fixOrRebuild, googleAdsLeads, newPatientsSource];

export const noteBySlug = (slug: string) => NOTES.find((n) => n.slug === slug);
