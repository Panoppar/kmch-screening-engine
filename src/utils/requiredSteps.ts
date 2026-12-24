import { AUDIT_C_GATE, ST5_BANDS } from '../data/careRuleTables';
import { CORE_STEPS, type Pathway, type ScreeningFormData, type StepId, type TargetedModule } from '../types/screening';
import { computeAuditCTotal, computeSt5Total } from './calculations';

/**
 * Feature 4.1 "Mandatory Trigger Enforcement" + stand-alone module tests.
 *
 * Whole Health: every CORE_STEP, then the extra sheets whose gates fire
 * (AUDIT-C -> full AUDIT right after lifestyle; ST-5 as the mental-health
 * questions, then the gates -> Barthel / own AD8, each only when the person
 * reports that risk themselves). Questions
 * about other people come last: the "people in your care" page after all core
 * questions about the person, and the elder page (only when they care for
 * someone aged 60+) after the person's own follow-up sheets.
 *
 * Targeted (one module, for promotion - e.g. a LINE rich-menu link to the
 * memory test): consent + a short "basics" step (age, sex, area) + only that
 * module's questions, keeping the same gates inside the module (e.g. AUDIT-C
 * still decides whether AUDIT 4-10 is asked). The person can continue to Whole Health
 * afterwards without re-typing anything.
 *
 * Pure function, re-run by the reducer on every field update.
 */
export function computeRequiredSteps(
  data: ScreeningFormData,
  pathway: Pathway | null,
  targetedModule: TargetedModule | null,
): StepId[] {
  if (pathway === 'targeted' && targetedModule && !hasRiskSignal(data)) {
    return ['consent', 'module-basics', ...moduleSteps(data, targetedModule), 'review'];
  }
  // Escalation: a Targeted session that turns up a real risk signal (not just an
  // age-based eligibility rule) continues straight into the full Whole Health
  // flow instead of stopping at a module-only result - see ScreeningContext,
  // which also flips `pathway` to 'whole' so the final result is unfiltered.
  return computeWholeSteps(data);
}

function computeWholeSteps(data: ScreeningFormData): StepId[] {
  // Each follow-up sheet comes straight after the question that triggers it, so a
  // topic (alcohol, mood, daily living, work) is finished before the next one starts.
  const steps: StepId[] = [];
  for (const step of CORE_STEPS) {
    if (step === 'triage-gates') {
      // Mental health: ST-5 only (no 2Q / 9Q / 8Q in the system) - a
      // counselor follows up when the result recommends it.
      steps.push('st5');
    }
    steps.push(step);
    if (step === 'lifestyle' && auditGate(data)) steps.push('audit-full');
  }
  if (adlGate(data)) steps.push('barthel-adl');
  // Caregiver / home self-care (C4, C6) only matter for someone who may need care
  // (IOC agreement 9), so they are asked after Barthel instead of to everyone.
  if (careGate(data)) steps.push('caregiver');
  if (memoryGate(data)) steps.push('ad8-self');
  steps.push('review');
  return steps;
}

/**
 * Real, self-reported risk answers only - deliberately narrower than the
 * adl/memory/occ *eligibility* gates below, which also fire on age alone.
 * Being 60+ picking the "lifestyle" module shouldn't force Whole Health;
 * reporting a genuine concern should.
 */
export function hasRiskSignal(data: ScreeningFormData): boolean {
  return (
    stressHigh(data) ||
    auditGate(data) ||
    data.adlGateAnswer === 'yes' ||
    data.memoryGateAnswer === 'yes' ||
    data.memoryGateAnswer === 'unsure' ||
    data.workGateAnswer === 'exposed'
  );
}

function stressHigh(data: ScreeningFormData): boolean {
  const { total, allAnswered } = computeSt5Total(data.st5);
  return allAnswered && total > ST5_BANDS.moderateMax;
}

function auditGate(data: ScreeningFormData): boolean {
  const gate = data.sex === 'male' ? AUDIT_C_GATE.male : AUDIT_C_GATE.female;
  return computeAuditCTotal(data.auditC) >= gate;
}

/** Barthel: only when the person says they need help with daily tasks (self-answered). */
function adlGate(data: ScreeningFormData): boolean {
  return data.adlGateAnswer === 'yes';
}

/** Own AD8: only when the person reports a memory concern (self-answered). */
function memoryGate(data: ScreeningFormData): boolean {
  return data.memoryGateAnswer === 'yes' || data.memoryGateAnswer === 'unsure';
}

/** Who the caregiver / self-care questions apply to - mirrors `needsCare` in the care plan engine. */
function careGate(data: ScreeningFormData): boolean {
  return (
    (data.ageYears != null && data.ageYears >= 60) ||
    adlGate(data) ||
    data.chronicConditions.some((c) => c !== 'none')
  );
}

/** Questions of each stand-alone module, after consent + basics. */
export function moduleSteps(data: ScreeningFormData, module: TargetedModule): StepId[] {
  switch (module) {
    case 'mental':
      return ['st5'];
    case 'memory':
      // Own AD8 only, when the basics step reports a memory concern.
      return memoryGate(data) ? ['ad8-self'] : [];
    case 'lifestyle':
      return auditGate(data) ? ['lifestyle', 'audit-full'] : ['lifestyle'];
    case 'adl':
      // The person chose this module, so Barthel is always asked.
      return ['barthel-adl', 'caregiver'];
    case 'occupational':
      return ['occ-risk'];
    case 'vaccines':
      // History feeds the flu/pneumococcal risk groups.
      return ['history', 'vaccines'];
    case 'metabolic':
      return ['history', 'anthro'];
    default:
      return [];
  }
}
