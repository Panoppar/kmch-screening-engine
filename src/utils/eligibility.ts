// Eligibility helpers shared by the rule engine (which vaccines to recommend)
// and the cost step (who gets the free influenza vaccine).

import type { ScreeningFormData } from '../types/screening';

/**
 * The 7 at-risk groups of the annual influenza campaign (Display Spec S10,
 * coverage rule COV-FLU-FREE): age >= 65, pregnancy, chronic lung / heart /
 * stroke / kidney disease, diabetes, cancer, thalassemia or weak immunity,
 * and BMI > 35. [B] The hospital should confirm the campaign year's list.
 */
export function isFluRiskGroup(data: ScreeningFormData, bmi: number | null): boolean {
  const chronic = data.chronicConditions;
  const hasRiskDisease = chronic.some((c) =>
    ['diabetes', 'ckd', 'ihd', 'stroke', 'copd_asthma', 'cancer'].includes(c),
  );
  const weakImmunity = data.vaccineAffectingConditions.some((c) => c !== 'none');
  return (
    (data.ageYears ?? 0) >= 65 ||
    data.pregnant === 'yes' ||
    hasRiskDisease ||
    weakImmunity ||
    (bmi != null && bmi > 35)
  );
}
