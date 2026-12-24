import type { StepId } from '../types/screening';
import { partCount } from './stepParts';

/**
 * UI grouping only: which steps are shown together as one "stage" on the mission
 * map. Order and presence of steps still come from `requiredSteps` (engine).
 * Groups are contiguous in requiredSteps so a stage is never split by another one.
 * `consent` is collected on the start page and is not part of any stage.
 */
export const MAIN_STAGES: { id: 1 | 2 | 3; steps: StepId[] }[] = [
  { id: 1, steps: ['demographics'] },
  { id: 2, steps: ['history', 'vaccines', 'anthro'] },
  // Follow-up sheets sit inside stage 3, right after the question that triggers them.
  {
    id: 3,
    steps: ['lifestyle', 'audit-full', 'st5', 'triage-gates', 'occ-risk', 'dependents', 'barthel-adl', 'caregiver', 'ad8-self'],
  },
];

/** Follow-up ("deep dive") steps the engine may append after the core steps. */
export const DEEP_STEPS: StepId[] = ['audit-full', 'barthel-adl', 'ad8-self'];

export type StageStatus = 'done' | 'current' | 'upcoming';

export interface StageInfo {
  id: 1 | 2 | 3;
  status: StageStatus;
  /** Number of pages in this stage right now (long steps count as several pages). */
  pageCount: number;
  /** Index into requiredSteps of the stage's first step (-1 when none are required). */
  firstIndex: number;
}

export function computeStages(requiredSteps: StepId[], currentIndex: number): StageInfo[] {
  return MAIN_STAGES.map(({ id, steps }) => {
    const indices = steps.map((s) => requiredSteps.indexOf(s)).filter((i) => i >= 0);
    const first = indices.length ? Math.min(...indices) : -1;
    const last = indices.length ? Math.max(...indices) : -1;
    let status: StageStatus = 'upcoming';
    if (last >= 0 && last < currentIndex) status = 'done';
    else if (first >= 0 && first <= currentIndex) status = 'current';
    const pageCount = indices.reduce((n, i) => n + partCount(requiredSteps[i]), 0);
    return { id, status, pageCount, firstIndex: first };
  });
}

export interface DeepDiveInfo {
  /** True once every main stage is finished - until then nothing is revealed. */
  revealed: boolean;
  unlocked: StepId[];
  notNeeded: StepId[];
}

export function computeDeepDives(requiredSteps: StepId[], stages: StageInfo[]): DeepDiveInfo {
  const revealed = stages.every((s) => s.status === 'done');
  const unlocked = DEEP_STEPS.filter((s) => requiredSteps.includes(s));
  return { revealed, unlocked, notNeeded: DEEP_STEPS.filter((s) => !unlocked.includes(s)) };
}
