import type { VaccineScreeningKey } from '../types/screening';

/** Feature 3: age/sex-specific rows (e.g. cervical screening) only render
 * for the people they actually apply to, instead of showing N/A clutter.
 * Shared by VaccinesStep (which items to show) and stepParts (how many
 * pages that list needs). */
export function applicableVaccineKeys(ageYears: number | null, sex: string | null): VaccineScreeningKey[] {
  const keys: VaccineScreeningKey[] = ['influenza', 'td_tdap'];
  if ((ageYears ?? 0) <= 45) keys.push('hpv', 'hepb');
  if ((ageYears ?? 0) >= 50) keys.push('pneumococcal', 'shingles');
  if (sex === 'female' && (ageYears ?? 0) >= 30 && (ageYears ?? 0) <= 59) keys.push('cervical_cancer');
  if ((ageYears ?? 0) >= 50 && (ageYears ?? 0) <= 70) keys.push('fit_colon');
  if ((ageYears ?? 0) >= 40) keys.push('oral_screening');
  if ((ageYears ?? 0) >= 35) keys.push('annual_dm_ht');
  return keys;
}

/** How many vaccine/screening cards are shown per page. */
export const VACCINE_ITEMS_PER_PAGE = 4;
