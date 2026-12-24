import {
  scoreAgeForDrs,
  scoreBmiForDrs,
  scoreBpForDrs,
  scoreWhtrForDrs,
} from '../data/careRuleTables';
import type { ScreeningFormData } from '../types/screening';

export function computeBmi(weightKg: number | null, heightCm: number | null): number | null {
  if (!weightKg || !heightCm || heightCm < 100 || heightCm > 220) return null;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export function computeWaistHeightRatio(
  waistCm: number | null,
  heightCm: number | null,
): number | null {
  if (!waistCm || !heightCm) return null;
  return Number((waistCm / heightCm).toFixed(2));
}

/** Sum of answered items only; -1 entries are treated as "not answered". */
function sumAnswered(items: number[]): { total: number; allAnswered: boolean } {
  let total = 0;
  let allAnswered = true;
  for (const v of items) {
    if (v < 0) {
      allAnswered = false;
    } else {
      total += v;
    }
  }
  return { total, allAnswered };
}

export function computeBarthelTotal(items: number[]): { total: number; allAnswered: boolean } {
  return sumAnswered(items);
}

export function computeSt5Total(items: number[]): { total: number; allAnswered: boolean } {
  return sumAnswered(items);
}

export function computeAuditCTotal(auditC: (number | null)[]): number {
  return auditC.reduce((sum: number, v) => sum + (v ?? 0), 0);
}

export function computeAuditFullTotal(auditC: (number | null)[], auditFull: number[]): number {
  const cTotal = computeAuditCTotal(auditC);
  const fullTotal = auditFull.reduce((sum, v) => sum + Math.max(v, 0), 0);
  return cTotal + fullTotal;
}

/** Thai Diabetes Risk Score (used to decide whether screening for DM is due below age 35). */
export function computeThaiDrs(
  age: number | null,
  bmi: number | null,
  whtr: number | null,
  sbp: number | null,
  dbp: number | null,
  familyHxDiabetes: ScreeningFormData['familyHxDiabetes'],
): number {
  const ageScore = age != null ? scoreAgeForDrs(age) : 0;
  const bmiScore = bmi != null ? scoreBmiForDrs(bmi) : 0;
  const whtrScore = whtr != null ? scoreWhtrForDrs(whtr) : 0;
  const bpScore = scoreBpForDrs(sbp, dbp);
  const familyScore = familyHxDiabetes === 'yes' ? 2 : 0;
  return ageScore + bmiScore + whtrScore + bpScore + familyScore;
}
