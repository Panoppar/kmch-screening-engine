import type { ScreeningFormData, StepId } from '../types/screening';
import { applicableVaccineKeys, VACCINE_ITEMS_PER_PAGE } from './vaccineEligibility';

/**
 * Long steps are shown as several short pages ("parts"). A part is pure layout:
 * every part edits the same step data, and the step still counts as one entry in
 * `requiredSteps`. Each step component renders only the fields of its `part`.
 */
export const STEP_PARTS: Partial<Record<StepId, number>> = {
  demographics: 3,
  history: 3,
  anthro: 2,
  lifestyle: 2,
  'audit-full': 3,
  'barthel-adl': 3,
  'ad8-self': 3,
  'occ-risk': 3,
};

/** Which items each page of the item-by-item scales shows (shared by the steps and requiredAnswers). */
export const AUDIT_PARTS = [[0, 1, 2], [3, 4], [5, 6]];
export const BARTHEL_PARTS = [[0, 1, 2], [3, 4, 5, 6], [7, 8, 9]];
/** AD8 item ranges [from, to) per page. */
export const AD8_PARTS: Array<[number, number]> = [
  [0, 3],
  [3, 6],
  [6, 8],
];

export interface StepPartProps {
  /** Zero-based part to render. */
  part?: number;
}

/** True when the DM/HT follow-up block (meds, 6-month follow-up, body map,
 * complications) applies - HistoryStep gives it its own page only then,
 * instead of combining it with vaccine-affecting conditions on one long page. */
export function hasDmHtFollowup(data: ScreeningFormData): boolean {
  return data.chronicConditions.includes('diabetes') || data.chronicConditions.includes('hypertension');
}

/** History's page order. Single source of truth for both HistoryStep (which
 * block to render) and CoreForm (which title to show for that page) - the
 * 'dmHt' page only exists when hasDmHtFollowup(data) is true. */
export const HISTORY_SLUGS = ['chronic', 'vaccineConditions', 'dmHt', 'family'] as const;
export type HistoryPartSlug = (typeof HISTORY_SLUGS)[number];

export function historyPartSlugs(hasDmOrHt: boolean): HistoryPartSlug[] {
  return hasDmOrHt ? [...HISTORY_SLUGS] : HISTORY_SLUGS.filter((s) => s !== 'dmHt');
}

/**
 * Some steps need more pages depending on the person's own answers (an older
 * person sees more applicable vaccines; someone with diabetes/hypertension
 * gets an extra follow-up page) - `data` is optional only so callers that
 * truly don't have it yet (e.g. before any answers exist) still get a sane
 * minimum count instead of crashing.
 */
export function partCount(stepId: StepId | undefined, data?: ScreeningFormData): number {
  if (stepId === 'history') return data ? (hasDmHtFollowup(data) ? 4 : 3) : 3;
  if (stepId === 'occ-risk') {
    // Everyone answers the hazard question; job details only when exposed or via a contract.
    if (!data) return 1;
    return data.workGateAnswer === 'exposed' || data.throughContract === 'yes' ? 3 : 1;
  }
  if (stepId === 'vaccines') {
    const n = data ? applicableVaccineKeys(data.ageYears, data.sex).length : 2;
    return Math.max(1, Math.ceil(n / VACCINE_ITEMS_PER_PAGE));
  }
  return (stepId && STEP_PARTS[stepId]) || 1;
}
