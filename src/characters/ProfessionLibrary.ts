import type { CharDef } from '../types';
import professionsData from './professions.json';

export type ProfessionCategory =
  | 'medical'
  | 'genz'
  | 'office'
  | 'sport'
  | 'family'
  | 'service';

export interface ProfessionPreset {
  id: string;
  labelVi: string;
  category: ProfessionCategory;
  categoryVi: string;
  def: CharDef;
}

export const PROFESSION_CATEGORIES = professionsData.categories as {
  id: ProfessionCategory;
  labelVi: string;
  color: string;
}[];

export const PROFESSION_LIBRARY = professionsData.presets as ProfessionPreset[];

export const PROFESSION_MAP: Record<string, ProfessionPreset> = Object.fromEntries(
  PROFESSION_LIBRARY.map((p) => [p.id, p]),
);

export const resolveProfessionPreset = (id?: string): ProfessionPreset | undefined =>
  id ? PROFESSION_MAP[id] : undefined;
