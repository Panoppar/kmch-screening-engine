// IOC v1.3.1 §4.3.1 `rule_items.csv` (draft): which sub-services each rule
// produces. `when` is the per-person `filter` column; the engine merges the
// same `key` coming from several rules (P8).

import type { ScreeningFormData } from '../types/screening';
import { occupationalExamKeys } from './occupationItems';

export type Organ = 'heart' | 'kidney' | 'brain' | 'lung' | 'eye' | 'foot';

export interface ItemContext {
  data: ScreeningFormData;
  ageYears: number;
  hasDm: boolean;
  /** Already measured in this screening (prevention_history: done -> not created, P8). */
  hasBp: boolean;
  hasWaist: boolean;
  hasGlucose: boolean;
  /** At least one counted chronic group (already followed in a clinic). */
  hasChronic: boolean;
  /** Organs with a known disease (chronic list) or a doctor-noted complication. */
  organs: Set<Organ>;
}

export interface RuleItem {
  key: string;
  when?: (ctx: ItemContext) => boolean;
  /** Replaces `key` with a person-specific list (occupational tests, certificates). */
  expand?: (ctx: ItemContext) => string[];
}

const dm = (ctx: ItemContext) => ctx.hasDm;
const needsBp = (ctx: ItemContext) => !ctx.hasBp;
const needsWaist = (ctx: ItemContext) => !ctx.hasWaist;
const needsGlucose = (ctx: ItemContext) => ctx.ageYears >= 20 && !ctx.hasGlucose;
const needsLipid = (ctx: ItemContext) => ctx.ageYears >= 20 && !ctx.hasChronic;
const organ = (o: Organ) => (ctx: ItemContext) => ctx.organs.has(o);

/** Specialists by organ (SV5): only when that organ actually has a disease. */
const ORGAN_SPECIALISTS: RuleItem[] = [
  { key: 'spec_heart', when: organ('heart') },
  { key: 'spec_kidney', when: organ('kidney') },
  { key: 'spec_neuro', when: organ('brain') },
  { key: 'spec_lung', when: organ('lung') },
  { key: 'eye_exam', when: organ('eye') },
];

export const RULE_ITEMS: Record<string, RuleItem[]> = {
  'CR-C1-1': [{ key: 'chronic_followup' }],
  'CR-C1-2': [{ key: 'chronic_followup' }, ...ORGAN_SPECIALISTS, { key: 'care_coordination' }],
  'CR-C1-3': [{ key: 'care_coordination' }],

  'CR-C2-0': [],
  'CR-C2-1a': [{ key: 'lifestyle_advice' }, { key: 'fbs' }],
  'CR-C2-1b': [{ key: 'ogtt_or_a1c' }],
  'CR-C2-1c': [{ key: 'lifestyle_advice' }, { key: 'home_bp' }],
  'CR-C2-2': [{ key: 'chronic_followup' }, { key: 'hba1c', when: dm }],
  'CR-C2-3': [
    { key: 'chronic_followup' },
    { key: 'hba1c', when: dm },
    { key: 'eye_exam', when: dm },
    { key: 'foot_exam', when: dm },
    { key: 'kidney_check' },
  ],
  'CR-C2-4': [
    { key: 'chronic_followup' },
    { key: 'hba1c', when: dm },
    { key: 'eye_exam', when: dm },
    { key: 'foot_exam', when: dm },
    { key: 'kidney_check' },
    ...ORGAN_SPECIALISTS,
    { key: 'care_coordination' },
  ],
  'CR-C2-5a': ORGAN_SPECIALISTS,
  'CR-C2-5b': [{ key: 'chronic_followup' }, ...ORGAN_SPECIALISTS],
  'CR-C2-6': [{ key: 'fbs' }],

  'CR-C3-1': [{ key: 'rehab' }, { key: 'care_coordination' }],
  'CR-C3-2': [{ key: 'care_coordination' }],
  'CR-C3-3': [{ key: 'care_coordination' }],
  'CR-C4-1': [{ key: 'care_coordination' }],
  'CR-C5-1': [{ key: 'pharmacist_review' }],
  'CR-C6-1': [{ key: 'selfcare_training' }],
  'CR-C8-1': [{ key: 'rehab' }],
  'CR-C8-NA': [{ key: 'nurse_assess' }],

  'CR-C9-1': [{ key: 'lifestyle_advice' }, { key: 'mood_recheck' }],
  'CR-C9-2': [{ key: 'counseling' }],

  'CR-C10-DM': [{ key: 'fbs', when: (ctx) => !ctx.hasGlucose && !ctx.hasDm }],
  'CR-C10-OCC': [{ key: '*', expand: (ctx) => occupationalExamKeys(ctx.data) }],

  'CR-C7-1': [{ key: 'memory_clinic' }],
  'CR-ELDER-2': [{ key: 'caregiver_info' }],
  'CR-C10-SMK1': [{ key: 'smoking_advice' }, { key: 'quitline' }],
  'CR-C10-SMK2': [{ key: 'quit_plan' }, { key: 'quitline' }],
  'CR-C10-ALC1': [{ key: 'alcohol_edu' }],
  'CR-C10-ALC2': [{ key: 'alcohol_edu' }, { key: 'alcohol_advice' }],
  'CR-C10-ALC3': [{ key: 'alcohol_advice' }],
  'CR-C10-ALC4': [{ key: 'alcohol_treatment' }],
  'CR-C10-OB': [
    { key: 'lifestyle_advice' },
    { key: 'bp', when: needsBp },
    { key: 'waist', when: needsWaist },
    { key: 'fbs', when: needsGlucose },
    { key: 'lipid', when: needsLipid },
  ],
  'CR-C10-CHILD': [{ key: 'child_care' }],
};
