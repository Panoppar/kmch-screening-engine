// Screening engine: the single entry point the backend uses to score a screening.
//
// Everything exported here is plain TypeScript with no React or browser APIs, so a
// Node.js backend can import it directly (see docs/HANDOFF.md). A backend in another
// language must reproduce the same results; tests/engine.test.ts holds the cases to
// compare against.

import { buildCarePlan, filterCarePlanForPathway } from '../utils/carePlanEngine';
import { computeRequiredSteps } from '../utils/requiredSteps';
import { describeFlag } from './redFlags';
import { buildCarePlanDisplay } from '../utils/carePlanDisplay';
import { buildPatientSummary } from '../utils/patientSummary';
import { createDefaultFormData } from '../utils/defaultFormData';
import type { CarePlan, Pathway, ScreeningFormData, TargetedModule } from '../types/screening';

/** Version of the scoring rules. Stored with every result (IOC G3); bump on any rule change. */
export const RULE_VERSION = 'v1.3.1-prd.2';

/** Version of the questionnaire shown in the patient app. */
export const FORM_VERSION = 'portal-v2.0';

export interface ScoreInput {
  pathway: Pathway;
  targetedModule: TargetedModule | null;
  answers: ScreeningFormData;
}

export interface ScoreOutput {
  ruleVersion: string;
  carePlan: CarePlan;
  /** Packages suggested on the result page (kept to compare with real bookings). */
  recommendedPackageCodes: string[];
  /** Plain result per health area (good / watch / act / info), for the admin dashboard. */
  domainResults: Array<{ domain: string; labelTh: string; tone: string }>;
  flags: Array<{
    flagCode: string;
    flagGroup: string;
    foundTh: string;
    recommendedActionTh: string;
  }>;
}

/**
 * Score one submitted screening. The backend calls this on POST /screenings and
 * stores the answers, the care plan and the flags in one transaction.
 * Which optional sections were asked is derived from the answers, so the client
 * cannot change it.
 */
export function scoreScreening(raw: ScoreInput): ScoreOutput {
  // Answers saved by an older form version may miss newer fields: fill them with defaults.
  const input = { ...raw, answers: { ...createDefaultFormData(), ...raw.answers } };
  const steps = computeRequiredSteps(input.answers, input.pathway, input.targetedModule);
  const carePlan = buildCarePlan(input.answers, {
    auditFullAdministered: steps.includes('audit-full'),
    barthelEligible: steps.includes('barthel-adl'),
  });
  const shown = filterCarePlanForPathway(carePlan, input.pathway, input.targetedModule);
  const display = buildCarePlanDisplay(shown, input.answers, { showPackage: input.pathway === 'whole' });
  return {
    ruleVersion: RULE_VERSION,
    carePlan,
    recommendedPackageCodes: display.packages.map((p) => p.code),
    domainResults: buildPatientSummary(shown, input.answers).map((r) => ({
      domain: r.key,
      labelTh: r.title.th,
      tone: r.tone,
    })),
    flags: carePlan.redFlags.map((f) => {
      const def = describeFlag(f);
      return {
        flagCode: def.code,
        flagGroup: def.group,
        foundTh: def.found.th,
        recommendedActionTh: def.recommendedAction.th,
      };
    }),
  };
}

export { buildCarePlan, filterCarePlanForPathway, computeRequiredSteps, createDefaultFormData };
export { toCamel, toSnake } from '../api/caseConvert';
export { FLAG_DEFINITIONS, FLAG_GROUP_LABELS, describeFlag, type FlagGroup } from './redFlags';
export { BOOKABLE_PACKAGE_IDS } from '../data/carePackages';
export type { CarePlan, Pathway, ScreeningFormData, TargetedModule } from '../types/screening';
/** Set `engineConfig.showPrices` once at startup from the consuming app's own config. */
export { engineConfig } from '../engineConfig';
