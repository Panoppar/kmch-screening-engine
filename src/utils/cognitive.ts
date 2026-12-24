// Cognitive screening (Cognitive Screening Spec v1.2, narrowed 18 Dec 2569):
// the person's own AD8 only, and only when they report a memory concern.
// Nobody answers AD8 for someone else.

import { AD8_CUTOFF_SELF } from '../data/ad8Items';
import type { Ad8Response, CognitiveSummary, ScreeningFormData } from '../types/screening';

/** AD8 total: count of `yes_change`; "don't know" scores 0; a blank item = not assessed (V10/V11). */
export function scoreAd8(answers: Array<Ad8Response | null>): number | null {
  if (answers.length !== 8 || answers.some((a) => a == null)) return null;
  return answers.filter((a) => a === 'yes_change').length;
}

export interface CognitiveResult {
  summary: CognitiveSummary;
  ad8SelfComplete: boolean;
  ad8SelfPositive: boolean;
  eligible: boolean;
}

/**
 * Screening only, AD8 only: a positive self AD8 (>= 2) is a recommendation to
 * see the memory clinic, which does any further testing itself. Below the
 * cut-off means "no recommendation yet", never "normal".
 */
export function assessCognition(data: ScreeningFormData): CognitiveResult {
  const ad8Self = scoreAd8(data.ad8Self);
  const ad8SelfPositive = ad8Self != null && ad8Self >= AD8_CUTOFF_SELF;
  const eligible = data.memoryGateAnswer === 'yes' || data.memoryGateAnswer === 'unsure' || ad8SelfPositive;

  let level: CognitiveSummary['level'];
  if (ad8SelfPositive) level = 'L1';
  else if (ad8Self != null) level = 'L0';
  else level = eligible ? 'not_assessed' : 'not_eligible';

  return {
    summary: { level, ad8Self },
    ad8SelfComplete: ad8Self != null,
    ad8SelfPositive,
    eligible,
  };
}
