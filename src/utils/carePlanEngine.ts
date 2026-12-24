// Pure, side-effect-free clinical rule engine translating a filled-in
// ScreeningFormData into the C1-C10 characteristic levels, risk flags,
// red-flag escalations, and care plan items described in
// KMCH_Risk_Screening_Care_Plan_IOC_v1.3.1 (sections 3-4). Each rule expands
// into sub-services (`plan_item_key`, data/ruleItems.ts) that are merged by
// key (P8). Turning those items into KMCH services, prices and wording is the
// display layer's job (utils/carePlanDisplay.ts, Display Spec S8-S12).
// Simplifications made for this PoC (e.g. the weight-for-height z-score table
// for 15-19y) are called out
// inline with TODO/MOCK comments.

import {
  AUDIT_ZONES,
  AUDIT_C_GATE,
  BARTHEL_BANDS,
  ST5_BANDS,
} from '../data/careRuleTables';
import { PLAN_ITEMS } from '../data/planItems';
import { RULE_ITEMS, type ItemContext, type Organ, type RuleItem } from '../data/ruleItems';
import type {
  CarePlan,
  CarePlanItem,
  CharacteristicResult,
  ChronicGroup,
  ClinicalDomain,
  PlanSignals,
  RedFlagAlert,
  RiskFlag,
  ScreeningFormData,
  TimeWindowCode,
  VaccineScreeningKey,
  SelfReportedReadings,
  TargetedModule,
} from '../types/screening';
import { TIME_WINDOW_ORDER } from '../types/screening';
import {
  computeAuditFullTotal,
  computeBarthelTotal,
  computeBmi,
  computeSt5Total,
  computeThaiDrs,
  computeWaistHeightRatio,
} from './calculations';
import { assessCognition } from './cognitive';
import { isFluRiskGroup } from './eligibility';
import { wfhZone, wfhHeightOutsideTable } from '../data/weightForHeightTh2564';

type PingpongColor =
  | 'white' | 'light_green' | 'dark_green' | 'yellow' | 'orange' | 'red' | 'black' | 'not_assessed';

type ComponentColor = Exclude<PingpongColor, 'not_assessed' | 'black' | 'dark_green'>;

const PINGPONG_LABELS: Record<PingpongColor, { th: string; en: string }> = {
  white: { th: 'ขาว', en: 'White' },
  light_green: { th: 'เขียวอ่อน', en: 'Light green' },
  dark_green: { th: 'เขียวเข้ม', en: 'Dark green' },
  yellow: { th: 'เหลือง', en: 'Yellow' },
  orange: { th: 'ส้ม', en: 'Orange' },
  red: { th: 'แดง', en: 'Red' },
  black: { th: 'ดำ', en: 'Black' },
  not_assessed: { th: 'ยังไม่ได้ประเมิน', en: 'Not assessed' },
};

const COLOR_SEVERITY: Record<Exclude<PingpongColor, 'not_assessed'>, number> = {
  white: 0,
  light_green: 1,
  dark_green: 2,
  yellow: 3,
  orange: 4,
  red: 5,
  black: 6,
};

/** Section 3.2 cut points; HbA1c only breaks ties when FBS is unavailable. */
function classifyFromFbs(fbs: number): ComponentColor {
  if (fbs < 100) return 'white';
  if (fbs <= 125) return 'light_green';
  if (fbs <= 154) return 'yellow';
  if (fbs <= 182) return 'orange';
  return 'red';
}

function classifyFromBp(sbp: number, dbp: number): ComponentColor {
  if (sbp < 120 && dbp < 80) return 'white';
  if (sbp <= 139 && dbp <= 89) return 'light_green';
  if (sbp <= 159 && dbp <= 99) return 'yellow';
  if (sbp <= 179 && dbp <= 109) return 'orange';
  return 'red';
}

function classifyFromHba1c(hba1c: number): ComponentColor {
  if (hba1c < 7) return 'yellow';
  if (hba1c <= 8) return 'orange';
  return 'red';
}

interface PingpongResult {
  /** Colour the rules act on (CR-C2-*). */
  color: PingpongColor;
  hasComplication: boolean;
  hasNewOrUnmanagedComplication: boolean;
  fbsUsable: boolean;
  fbsColor: ComponentColor | null;
  bpColor: ComponentColor | null;
  hba1cColor: ComponentColor | null;
  /** FBS >= 126 in someone with no diabetes diagnosis -> confirm first (CR-C2-6). */
  undiagnosedHighGlucose: boolean;
}

function classifyPingpong(data: ScreeningFormData): PingpongResult {
  const hasComplication = data.complications.some((c) => c !== 'unknown' && c !== 'none');
  const fbsUsable = data.lastFbs != null && data.lastFastingAtLeast8h === 'yes';
  const hasDm = data.chronicConditions.includes('diabetes');

  const fbsColor = fbsUsable && data.lastFbs != null ? classifyFromFbs(data.lastFbs) : null;
  const bpColor =
    data.lastSbp != null && data.lastDbp != null ? classifyFromBp(data.lastSbp, data.lastDbp) : null;
  const hba1cColor =
    !fbsUsable && data.lastHba1cPercent != null ? classifyFromHba1c(data.lastHba1cPercent) : null;

  const undiagnosedHighGlucose = !hasDm && fbsUsable && (data.lastFbs ?? 0) >= 126;

  // A single high sugar reading in someone not yet diagnosed does not make
  // them a "patient" (IOC 3.2): the glucose part waits for the confirm test.
  const candidates: ComponentColor[] = [];
  if (fbsColor && !undiagnosedHighGlucose) candidates.push(fbsColor);
  if (bpColor) candidates.push(bpColor);
  if (hba1cColor && !undiagnosedHighGlucose) candidates.push(hba1cColor);

  // "On medication and controlled" overrides light_green with dark_green (same numeric band).
  let color: PingpongColor;
  if (candidates.length === 0) {
    color = 'not_assessed';
  } else {
    const worst = candidates.reduce((a, b) => (COLOR_SEVERITY[b] > COLOR_SEVERITY[a] ? b : a));
    color = worst === 'light_green' && data.onDmHtMed === 'yes' ? 'dark_green' : worst;
  }

  if (hasComplication) color = 'black';

  const hasNewOrUnmanagedComplication =
    hasComplication &&
    (data.complicationNewThisMonth === 'yes' || data.dmHtFollowup6m === 'no');

  return {
    color,
    hasComplication,
    hasNewOrUnmanagedComplication,
    fbsUsable,
    fbsColor,
    bpColor,
    hba1cColor,
    undiagnosedHighGlucose,
  };
}

type BarthelLevel = 'social' | 'home_bound' | 'bed_bound' | 'not_assessed' | 'not_eligible';

function classifyBarthel(
  data: ScreeningFormData,
  eligible: boolean,
): { level: BarthelLevel; total: number } {
  if (!eligible) return { level: 'not_eligible', total: 0 };
  const { total, allAnswered } = computeBarthelTotal(data.barthelItems);
  if (!allAnswered) return { level: 'not_assessed', total };
  if (total <= BARTHEL_BANDS.bedBoundMax) return { level: 'bed_bound', total };
  if (total <= BARTHEL_BANDS.homeBoundMax) return { level: 'home_bound', total };
  return { level: 'social', total };
}

type AuditZone = 'I' | 'II' | 'III' | 'IV' | 'not_assessed';

function classifyAuditZone(data: ScreeningFormData, gateTriggered: boolean): { zone: AuditZone; total: number } {
  const total = computeAuditFullTotal(data.auditC, gateTriggered ? data.auditFull : []);
  if (!gateTriggered) return { zone: 'I', total }; // below AUDIT-C gate => Zone I by definition
  if (total <= AUDIT_ZONES.zoneIMax) return { zone: 'I', total };
  if (total <= AUDIT_ZONES.zoneIIMax) return { zone: 'II', total };
  if (total <= AUDIT_ZONES.zoneIIIMax) return { zone: 'III', total };
  return { zone: 'IV', total };
}

type C9Level = 'L0' | 'L1' | 'L2' | 'not_assessed';

/**
 * C9 mental health: ST-5 only (2Q / 9Q / 8Q are no longer asked in the system).
 *  - L2: ST-5 >= 8 (high / highest stress) -> recommend a counselor
 *  - L1: ST-5 5-7 (moderate) -> stress-management advice and a re-check
 *  - L0: ST-5 0-4 -> no recommendation yet (never shown as "normal")
 * [P] action and timing proposed by the team, to be confirmed by the hospital.
 */
function classifyC9(data: ScreeningFormData): { level: C9Level } {
  const { total, allAnswered } = computeSt5Total(data.st5);
  if (!allAnswered) return { level: 'not_assessed' };
  if (total > ST5_BANDS.moderateMax) return { level: 'L2' };
  if (total > ST5_BANDS.lowMax) return { level: 'L1' };
  return { level: 'L0' };
}

type C1Status = 'S0' | 'S1' | 'S2' | 'S3' | 'S4';

/**
 * IOC 3.1 C1. Two deliberate choices beyond the table:
 *  - S1 ("healthy") needs the explicit answer "no chronic condition" (G1).
 *  - A diagnosed condition with readings in the white / light-green band is S2
 *    (the table leaves that combination undefined; falling to S0 would drop
 *    their routine follow-up).
 */
function classifyC1(
  chronicCount: number,
  chronicNone: boolean,
  pingpong: PingpongColor,
  barthel: BarthelLevel,
): C1Status {
  const dependent = barthel === 'home_bound' || barthel === 'bed_bound';
  if (dependent) return 'S4';
  const complex = pingpong === 'orange' || pingpong === 'red' || pingpong === 'black' || chronicCount >= 2;
  if (complex) return 'S3';
  const readingKnown = pingpong !== 'not_assessed';
  if (chronicCount >= 1 && readingKnown) return 'S2';
  const healthy = chronicNone && (pingpong === 'white' || pingpong === 'light_green');
  if (healthy) return 'S1';
  return 'S0';
}

function classifyObesity(data: ScreeningFormData, bmi: number | null, whtr: number | null) {
  if (data.pregnant === 'yes') return { flagged: false, basis: [] as string[] };
  if (data.ageYears == null) return { flagged: false, basis: [] as string[] };

  if (data.ageYears >= 15 && data.ageYears <= 19) {
    // Dept. of Health 2564 weight-for-height (Table 8): above +2 SD (starting obese / obese) = flag.
    // Plump (+1.5 to +2 SD) is recorded but not counted. Missing sex/weight/height -> not assessed (no flag).
    const sex = data.sex as 'male' | 'female' | null;
    // Height outside the table (male 90-185 / female 90-175 cm): fall back to waist > height / 2
    // (Eslami 2023 meta-analysis, ages 2-19: pooled optimal WHtR 0.49, 0.5 recommended). No waist -> not assessed.
    if (wfhHeightOutsideTable(sex, data.heightCm)) {
      const flagged = whtr != null && whtr > 0.5;
      return { flagged, basis: flagged ? ['whtr_teen_outside_table'] : [] };
    }
    const zone = wfhZone(sex, data.heightCm, data.weightKg);
    const flagged = zone === 'overweight' || zone === 'obese';
    return { flagged, basis: flagged ? [`wfh_${zone}`] : [] };
  }

  const basis: string[] = [];
  if (bmi != null && bmi >= 25) basis.push('bmi');
  if (whtr != null && whtr > 0.5) basis.push('whtr');
  if (
    data.waistCm != null &&
    data.sex != null &&
    ((data.sex === 'male' && data.waistCm >= 90) || (data.sex === 'female' && data.waistCm >= 80))
  ) {
    basis.push('waist');
  }
  return { flagged: basis.length > 0, basis };
}

function isDmScreenDue(data: ScreeningFormData, bmi: number | null, whtr: number | null): boolean {
  const hasRiskFactor =
    data.chronicConditions.includes('hypertension') ||
    (bmi != null && bmi >= 27.5 && data.familyHxDiabetes === 'yes');
  if (data.ageYears != null && data.ageYears >= 35) return true;
  if (hasRiskFactor) return true;
  const drs = computeThaiDrs(data.ageYears, bmi, whtr, data.lastSbp, data.lastDbp, data.familyHxDiabetes);
  return drs >= 8;
}

/** Sub-service for each age/sex-based history question (CR-C10-AGE). */
const HISTORY_ITEM: Record<VaccineScreeningKey, string | null> = {
  influenza: 'flu_vaccine',
  td_tdap: 'td_vaccine',
  pneumococcal: 'pneumo_vaccine',
  shingles: 'shingles_vaccine',
  hpv: 'hpv_vaccine',
  hepb: 'hepb_vaccine',
  cervical_cancer: 'cervical_screen',
  fit_colon: 'stool_occult',
  oral_screening: 'oral_exam',
  annual_dm_ht: null, // covered by CR-C10-DM / CR-NA
};

function historyStatus(data: ScreeningFormData, key: VaccineScreeningKey) {
  return data.vaccineHistory.find((v) => v.key === key)?.status ?? 'unknown';
}

/** Which history items are due for this person (done in the interval -> not created, P8). */
function dueHistoryItems(data: ScreeningFormData): string[] {
  const age = data.ageYears ?? 0;
  const sex = data.sex;
  const bmi = computeBmi(data.weightKg, data.heightCm);
  const notDone = (k: VaccineScreeningKey) => historyStatus(data, k) !== 'done';
  const never = (k: VaccineScreeningKey) => historyStatus(data, k) === 'never';
  const due: Array<[VaccineScreeningKey, boolean]> = [
    ['influenza', (age >= 65 || isFluRiskGroup(data, bmi)) && notDone('influenza')],
    ['td_tdap', never('td_tdap')],
    ['pneumococcal', age >= 50 && notDone('pneumococcal')],
    ['shingles', age >= 50 && notDone('shingles')],
    ['hpv', age <= 45 && never('hpv')],
    ['hepb', age <= 45 && never('hepb')],
    ['cervical_cancer', sex === 'female' && age >= 30 && age <= 59 && notDone('cervical_cancer')],
    ['fit_colon', age >= 50 && age <= 70 && notDone('fit_colon')],
    ['oral_screening', age >= 40 && notDone('oral_screening')],
  ];
  return due.filter(([, isDue]) => isDue).map(([key]) => HISTORY_ITEM[key]!);
}

let itemCounter = 0;
function nextId(): string {
  itemCounter += 1;
  return `item-${itemCounter}`;
}

interface Interval {
  th: string;
  en: string;
}
const NONE: Interval = { th: '', en: '' };

function organsOf(data: ScreeningFormData): Set<Organ> {
  const organs = new Set<Organ>();
  const chronic = data.chronicConditions;
  if (chronic.includes('ihd')) organs.add('heart');
  if (chronic.includes('ckd')) organs.add('kidney');
  if (chronic.includes('stroke')) organs.add('brain');
  if (chronic.includes('copd_asthma')) organs.add('lung');
  for (const c of data.complications) {
    if (c === 'heart') organs.add('heart');
    if (c === 'kidney') organs.add('kidney');
    if (c === 'brain') organs.add('brain');
    if (c === 'eye') organs.add('eye');
    if (c === 'foot') organs.add('foot');
  }
  return organs;
}

/** P1/P2/P8: one item per plan_item_key; fastest window wins, every rule is kept. */
function mergeItem(items: CarePlanItem[], candidate: CarePlanItem) {
  const existing = items.find((i) => i.key === candidate.key && i.instance === candidate.instance);
  if (!existing) {
    items.push(candidate);
    return;
  }
  const faster =
    TIME_WINDOW_ORDER.indexOf(candidate.timeWindow) < TIME_WINDOW_ORDER.indexOf(existing.timeWindow);
  if (faster) {
    existing.timeWindow = candidate.timeWindow;
    if (candidate.intervalTh) {
      existing.intervalTh = candidate.intervalTh;
      existing.intervalEn = candidate.intervalEn;
    }
  } else if (!existing.intervalTh && candidate.intervalTh) {
    existing.intervalTh = candidate.intervalTh;
    existing.intervalEn = candidate.intervalEn;
  }
  existing.triggeredBy = Array.from(new Set([...existing.triggeredBy, ...candidate.triggeredBy]));
  existing.domains = Array.from(new Set([...existing.domains, ...candidate.domains]));
}

export interface EngineInputFlags {
  auditFullAdministered: boolean;
  barthelEligible: boolean;
}

type SignalLevel = PlanSignals['glucose'];

function toSignal(color: ComponentColor | null): SignalLevel {
  if (color === null) return 'not_assessed';
  if (color === 'white') return 'normal';
  if (color === 'light_green') return 'slightly_high';
  if (color === 'yellow') return 'high';
  return 'very_high';
}

/**
 * Readings typed into the self-service portal are context for staff only (IOC §2.1 / L3):
 * waist, BP and glucose are scored only when they come from the staff station or MedHIS.
 * Self-reported values are therefore blanked before the rules run, so the plan still asks
 * for a real measurement (CR-NA bp / fbs / waist).
 */
function scoredReadings(input: ScreeningFormData): ScreeningFormData {
  if (input.measurementSource === 'station') return input;
  return {
    ...input,
    waistCm: null,
    lastFbs: null,
    lastFastingAtLeast8h: null,
    lastHba1cPercent: null,
    lastSbp: null,
    lastDbp: null,
  };
}

function selfReportedReadings(input: ScreeningFormData): SelfReportedReadings | null {
  if (input.measurementSource === 'station') return null;
  const r: SelfReportedReadings = {
    waistCm: input.waistCm,
    fbs: input.lastFbs,
    fasting: input.lastFastingAtLeast8h,
    hba1c: input.lastHba1cPercent,
    sbp: input.lastSbp,
    dbp: input.lastDbp,
  };
  return Object.values(r).some((v) => v != null) ? r : null;
}

export function buildCarePlan(input: ScreeningFormData, flags: EngineInputFlags): CarePlan {
  const data = scoredReadings(input);
  const bmi = computeBmi(data.weightKg, data.heightCm);
  const whtr = computeWaistHeightRatio(data.waistCm, data.heightCm);
  const age = data.ageYears ?? 0;
  // "none" (answered: no condition) and unmapped "other" never count as a group (IOC agreement 12).
  const countedGroups = data.chronicConditions.filter(
    (c): c is Exclude<ChronicGroup, 'none' | 'other'> => c !== 'none' && c !== 'other',
  );
  const chronicCount = countedGroups.length;
  const chronicNone = data.chronicConditions.includes('none') && chronicCount === 0;

  const pingpong = classifyPingpong(data);
  const barthel = classifyBarthel(data, flags.barthelEligible);
  const auditGateTriggered =
    computeAuditFullTotal(data.auditC, []) >= (data.sex === 'male' ? AUDIT_C_GATE.male : AUDIT_C_GATE.female);
  const audit = classifyAuditZone(data, auditGateTriggered && flags.auditFullAdministered);
  const c9 = classifyC9(data);
  const c1Status = classifyC1(chronicCount, chronicNone, pingpong.color, barthel.level);
  const obesity = classifyObesity(data, bmi, whtr);
  const dmScreenDue = isDmScreenDue(data, bmi, whtr);

  const bpMissing = data.lastSbp == null || data.lastDbp == null;
  const itemCtx: ItemContext = {
    data,
    ageYears: age,
    hasDm: data.chronicConditions.includes('diabetes'),
    hasBp: !bpMissing,
    hasWaist: data.waistCm != null,
    hasGlucose: pingpong.fbsUsable || data.lastHba1cPercent != null,
    hasChronic: chronicCount > 0,
    organs: organsOf(data),
  };

  const items: CarePlanItem[] = [];
  const redFlags: RedFlagAlert[] = [];
  const flagsOut: RiskFlag[] = [];

  /** Expand one rule into its sub-services and merge them into the plan. */
  function addRule(
    ruleId: string,
    timeWindow: TimeWindowCode,
    interval: Interval,
    domain: ClinicalDomain,
    only?: string[],
    extra?: { instance?: string; param?: number },
  ) {
    const entries: Array<Pick<RuleItem, 'key' | 'when'>> = (RULE_ITEMS[ruleId] ?? []).flatMap((entry) =>
      entry.expand ? entry.expand(itemCtx).map((key) => ({ key })) : [entry],
    );
    for (const entry of entries) {
      if (only && !only.includes(entry.key)) continue;
      if (entry.when && !entry.when(itemCtx)) continue;
      const def = PLAN_ITEMS[entry.key];
      mergeItem(items, {
        id: nextId(),
        key: entry.key,
        svCode: def?.sv ?? 'SV1',
        timeWindow,
        intervalTh: interval.th,
        intervalEn: interval.en,
        triggeredBy: [ruleId],
        domains: [domain],
        instance: extra?.instance,
        param: extra?.param,
      });
    }
  }

  /** CR-NA: a characteristic the person qualifies for but nobody has assessed yet (G1). */
  function addAssessItem(key: string, domain: ClinicalDomain) {
    const def = PLAN_ITEMS[key];
    mergeItem(items, {
      id: nextId(),
      key,
      svCode: def?.sv ?? 'SV1',
      timeWindow: 'U1',
      intervalTh: '',
      intervalEn: '',
      triggeredBy: ['CR-NA'],
      domains: [domain],
    });
  }

  // ---- C1 health status ----
  if (c1Status === 'S2') {
    addRule('CR-C1-1', 'U0', { th: 'ตามนัดคลินิก', en: 'Per clinic appointment' }, 'chronic');
  } else if (c1Status === 'S3') {
    addRule('CR-C1-2', 'U2', { th: 'ตามแพทย์', en: 'As directed by physician' }, 'chronic');
  } else if (c1Status === 'S4') {
    addRule('CR-C1-3', 'U2', { th: 'ทุก 3 เดือน', en: 'Every 3 months' }, 'care_coordination');
  }
  // S0 = "not enough data": the missing pieces below each raise their own CR-NA item.

  // ---- C2 pingpong ----
  const glucoseUnknown = !pingpong.fbsUsable && data.lastHba1cPercent == null;
  if (pingpong.color === 'not_assessed' || bpMissing || glucoseUnknown) {
    // Only the missing component is requested (e.g. FBS given but not fasting -> repeat FBS).
    if (bpMissing) addAssessItem('bp', 'other');
    if (glucoseUnknown && !pingpong.undiagnosedHighGlucose) addAssessItem('fbs', 'other');
  }

  const colorRule = pingpong.color;
  if (colorRule === 'black') {
    if (pingpong.hasNewOrUnmanagedComplication) {
      addRule('CR-C2-5a', 'U4', NONE, 'chronic');
      redFlags.push({
        code: 'pingpong_black_new',
        messageTh: 'ปิงปองสีดำ (มีโรคแทรกซ้อน) เพิ่งพบ หรือไม่มีแพทย์ติดตามใน 6 เดือน',
        messageEn: 'Black pingpong (complications) newly found, or no follow-up in 6 months',
        ruleId: 'CR-C2-5a',
      });
    } else {
      addRule('CR-C2-5b', 'U2', { th: 'ตามระยะภาวะแทรกซ้อน', en: 'Per complication stage' }, 'chronic');
    }
  } else if (colorRule === 'orange' || colorRule === 'red') {
    addRule('CR-C2-4', 'U2', { th: 'ตามแพทย์', en: 'As directed by physician' }, 'chronic');
  } else if (colorRule === 'yellow') {
    addRule(
      'CR-C2-3',
      'U2',
      { th: 'ตรวจตา/เท้า/ไต ปีละครั้ง', en: 'Eye/foot/kidney check yearly' },
      'chronic',
    );
  } else if (colorRule === 'dark_green') {
    addRule('CR-C2-2', 'U0', { th: 'A1C ทุก 2-6 เดือน', en: 'A1C every 2-6 months' }, 'chronic');
  } else if (colorRule === 'light_green') {
    const fbs = pingpong.fbsColor === 'light_green' ? data.lastFbs : null;
    if (fbs != null && fbs >= 110) {
      addRule('CR-C2-1b', 'U1', { th: 'ตามผลตรวจ', en: 'Depending on the result' }, 'preventive');
    } else if (fbs != null) {
      addRule('CR-C2-1a', 'U0', { th: 'ตรวจน้ำตาลทุก 1 ปี', en: 'Blood sugar yearly' }, 'lifestyle');
    }
    if (pingpong.bpColor === 'light_green' && pingpong.fbsColor !== 'light_green') {
      addRule('CR-C2-1c', 'U0', { th: 'ปีละครั้ง', en: 'Yearly' }, 'lifestyle');
    }
  }
  if (pingpong.undiagnosedHighGlucose) {
    addRule('CR-C2-6', 'U3', NONE, 'chronic');
  }

  // ---- C3 ADL ----
  const helpNotAlways = data.helpWhenSick === 'sometimes' || data.helpWhenSick === 'none';
  if (barthel.level === 'home_bound') {
    addRule('CR-C3-1', 'U2', { th: 'ทุก 3 เดือน', en: 'Every 3 months' }, 'adl');
  } else if (barthel.level === 'bed_bound') {
    // C4 >= L1 = help only sometimes or never. Registry data is not collected in the portal.
    if (helpNotAlways) {
      addRule('CR-C3-2', 'U4', { th: 'ทุกเดือน', en: 'Monthly' }, 'care_coordination');
      redFlags.push({
        code: 'bedbound_no_caregiver',
        messageTh: 'ติดเตียงและไม่มีผู้ดูแลประจำ',
        messageEn: 'Bed-bound without a regular caregiver',
        ruleId: 'CR-C3-2',
      });
    } else {
      addRule('CR-C3-3', 'U2', { th: 'ทุกเดือน', en: 'Monthly' }, 'care_coordination');
    }
  } else if (barthel.level === 'not_assessed') {
    // Barthel gate was positive but the sheet is incomplete -> keep it as an assessment task.
    mergeItem(items, {
      id: nextId(),
      key: 'nurse_assess',
      svCode: 'SV10',
      timeWindow: 'U1',
      intervalTh: '',
      intervalEn: '',
      triggeredBy: ['CR-NA'],
      domains: ['adl'],
    });
  }

  // ---- C4 caregiver: only matters for someone who needs care (agreement 9) ----
  const needsCare =
    age >= 60 ||
    c1Status === 'S2' ||
    c1Status === 'S3' ||
    c1Status === 'S4' ||
    barthel.level === 'home_bound' ||
    barthel.level === 'bed_bound' ||
    data.selfcareAbility === 'can' ||
    data.selfcareAbility === 'cannot';
  if (data.helpWhenSick === 'none' && needsCare) {
    addRule('CR-C4-1', 'U1', { th: 'ปีละครั้ง', en: 'Yearly' }, 'care_coordination');
  }

  // ---- C5 polypharmacy ----
  if (data.medCount != null && data.medCount >= 10) {
    addRule('CR-C5-1', 'U0', { th: 'ตามรอบห้องยา (ลำดับก่อน)', en: 'Per pharmacy schedule (priority)' }, 'chronic');
  } else if (data.medCount != null && data.medCount >= 5) {
    addRule('CR-C5-1', 'U0', { th: 'ตามรอบห้องยา', en: 'Per pharmacy schedule' }, 'chronic');
  }

  // ---- C6 self-care skill ----
  if (data.selfcareAbility === 'cannot') {
    addRule('CR-C6-1', 'U2', { th: 'ตามพยาบาล', en: 'As directed by nurse' }, 'adl');
  }

  // ---- C7 memory (Cognitive Screening Spec v1.2): AD8 only, then a recommendation ----
  const cognition = assessCognition(data);
  const c7Level = cognition.summary.level;
  // Eligible but no complete AD8 yet -> ask for the 8 questions (CR-NA).
  if (c7Level === 'not_assessed') addAssessItem('ad8_assess', 'adl');
  // Positive AD8 -> recommend the memory clinic, which decides on any further testing.
  if (c7Level === 'L1') addRule('CR-C7-1', 'U2', NONE, 'adl');

  // ---- Caregiver side (path A): outcomes only, never scores or identity (K5) ----
  if (data.elderInCare === 'yes') addRule('CR-ELDER-2', 'U0', NONE, 'other');

  // ---- C8 nursing need: assessed by clinician only ----
  if (c1Status === 'S3' || c1Status === 'S4') {
    addRule('CR-C8-NA', 'U1', NONE, 'adl');
  }

  // ---- C9 mental health ----
  // ST-5 only; the counselor does any further assessment themselves.
  if (c9.level === 'L1') {
    addRule('CR-C9-1', 'U1', { th: 'ประเมินซ้ำใน 3-6 เดือน', en: 'Re-check in 3-6 months' }, 'mental');
  } else if (c9.level === 'L2') {
    addRule('CR-C9-2', 'U2', NONE, 'mental');
  }

  // ---- C10: age-based screening / vaccines (prevention history removes what is already done) ----
  if (dmScreenDue) {
    addRule('CR-C10-DM', 'U0', { th: 'เจาะที่สถานีได้', en: 'Can be drawn at the station' }, 'preventive');
  }
  const dueKeys = dueHistoryItems(data);
  for (const key of dueKeys) {
    const def = PLAN_ITEMS[key];
    mergeItem(items, {
      id: nextId(),
      key,
      svCode: def?.sv ?? 'SV3',
      timeWindow: 'U0',
      intervalTh: '',
      intervalEn: '',
      triggeredBy: ['CR-C10-AGE'],
      domains: ['preventive'],
    });
  }
  // Breast cancer: advice only (no risk questions, no automatic mammogram) — team decision 22 Oct 2569.
  if (data.sex === 'female' && age >= 20) {
    mergeItem(items, {
      id: nextId(),
      key: 'breast_awareness',
      svCode: 'SV1',
      timeWindow: 'U0',
      intervalTh: '',
      intervalEn: '',
      triggeredBy: ['CR-C10-AGE'],
      domains: ['preventive'],
    });
  }
  if (bpMissing && age >= 15) {
    mergeItem(items, {
      id: nextId(),
      key: 'bp',
      svCode: 'SV1',
      timeWindow: 'U0',
      intervalTh: '',
      intervalEn: '',
      triggeredBy: ['CR-C10-AGE'],
      domains: ['preventive'],
    });
  }
  // Waist is measured for everyone 15+ (not self-measured from LINE); pregnancy excludes it.
  if (data.waistCm == null && age >= 15 && data.pregnant !== 'yes') addAssessItem('waist', 'other');

  // ---- C10 occupational ----
  const realHazards = data.occHazards.filter((h) => h !== 'none');
  if (realHazards.length > 0 || data.workGateAnswer === 'exposed' || data.throughContract === 'yes') {
    const intervalByRisk: Record<string, Interval> = {
      high: { th: 'ทุก 6 เดือน', en: 'Every 6 months' },
      very_high: { th: 'ทุก 3 เดือน', en: 'Every 3 months' },
    };
    const interval =
      (data.occRiskLevelEmployer && intervalByRisk[data.occRiskLevelEmployer]) ?? {
        th: 'ปีละครั้ง',
        en: 'Yearly',
      };
    addRule('CR-C10-OCC', 'U0', interval, 'preventive');
  }

  // ---- C10 behavior flags (campaign-only unless a rule maps to a service) ----
  if (data.smoking === 'current') {
    flagsOut.push({
      code: 'smoker',
      labelTh: 'บุหรี่',
      labelEn: 'Smoking',
      valueTh: data.quitReady === 'yes' ? 'สูบ, พร้อมเลิก' : 'สูบ, ยังไม่พร้อมเลิก',
      valueEn: data.quitReady === 'yes' ? 'Smoker, ready to quit' : 'Smoker, not ready to quit',
    });
    if (data.quitReady === 'yes') {
      addRule('CR-C10-SMK2', 'U3', { th: 'ไม่สำเร็จใน 3 เดือน ส่งต่อ/1600', en: 'Not quit in 3 months: refer / 1600' }, 'lifestyle');
    } else {
      addRule('CR-C10-SMK1', 'U0', { th: 'ถามซ้ำทุกครั้งที่มา', en: 'Re-ask at every visit' }, 'lifestyle');
    }
  }

  if (audit.zone !== 'not_assessed') {
    const zoneLabels: Record<string, { th: string; en: string }> = {
      I: { th: 'Zone I', en: 'Zone I' },
      II: { th: 'Zone II', en: 'Zone II' },
      III: { th: 'Zone III', en: 'Zone III' },
      IV: { th: 'Zone IV', en: 'Zone IV' },
    };
    flagsOut.push({
      code: 'alcohol_zone',
      labelTh: 'สุรา (AUDIT Zone)',
      labelEn: 'Alcohol (AUDIT Zone)',
      valueTh: zoneLabels[audit.zone].th,
      valueEn: zoneLabels[audit.zone].en,
    });
    if (audit.zone === 'I' && (data.auditC[0] ?? 0) > 0) {
      addRule('CR-C10-ALC1', 'U0', NONE, 'lifestyle');
    } else if (audit.zone === 'II') {
      addRule('CR-C10-ALC2', 'U0', { th: 'ปีละครั้ง', en: 'Yearly' }, 'lifestyle');
    } else if (audit.zone === 'III') {
      addRule('CR-C10-ALC3', 'U1', { th: 'ติดตาม 3-6 เดือน', en: 'Follow-up in 3-6 months' }, 'lifestyle');
    } else if (audit.zone === 'IV') {
      addRule('CR-C10-ALC4', 'U2', { th: 'ตามแพทย์', en: 'As directed by physician' }, 'mental');
    }
  }

  if (obesity.flagged) {
    flagsOut.push({
      code: 'obesity',
      labelTh: 'ภาวะอ้วน',
      labelEn: 'Obesity',
      valueTh: `พบจาก: ${obesity.basis.join(', ')}`,
      valueEn: `Basis: ${obesity.basis.join(', ')}`,
    });
    addRule('CR-C10-OB', 'U0', { th: 'ปีละครั้ง', en: 'Yearly' }, 'lifestyle');
  }

  const childAges = data.childrenInCare
    .map((c, index) => ({ index, age: c.ageYears }))
    .filter((c) => c.age == null || (c.age >= 0 && c.age <= 14));
  if (childAges.length > 0) {
    flagsOut.push({
      code: 'child_in_care',
      labelTh: 'เด็กในความดูแล',
      labelEn: 'Children in care',
      valueTh: `${childAges.length} คน`,
      valueEn: `${childAges.length} child(ren)`,
    });
    for (const child of childAges) {
      addRule('CR-C10-CHILD', 'U0', { th: 'ตามตาราง EPI', en: 'Per EPI schedule' }, 'pediatric', undefined, {
        instance: String(child.index),
        param: child.age ?? undefined,
      });
    }
  }

  // ---- Characteristics summary (ง1 equivalent, staff view) ----
  const characteristics: CharacteristicResult[] = [
    {
      code: 'C1',
      labelTh: 'สถานะสุขภาพ',
      labelEn: 'Health status',
      level: c1Status,
      levelLabelTh: c1Status,
      levelLabelEn: c1Status,
      redFlag: false,
    },
    {
      code: 'C2',
      labelTh: 'น้ำตาลและความดัน (ปิงปองจราจร 7 สี)',
      labelEn: 'Blood sugar & pressure (7-colour traffic light)',
      level: pingpong.color,
      levelLabelTh: PINGPONG_LABELS[pingpong.color].th,
      levelLabelEn: PINGPONG_LABELS[pingpong.color].en,
      redFlag: pingpong.color === 'black' && pingpong.hasNewOrUnmanagedComplication,
    },
    {
      code: 'C3',
      labelTh: 'ความสามารถในกิจวัตรประจำวัน (ADL)',
      labelEn: 'Activities of daily living (ADL)',
      level: barthel.level,
      levelLabelTh:
        barthel.level === 'social'
          ? 'ติดสังคม'
          : barthel.level === 'home_bound'
            ? 'ติดบ้าน'
            : barthel.level === 'bed_bound'
              ? 'ติดเตียง'
              : barthel.level === 'not_eligible'
                ? 'ไม่เข้าเกณฑ์อายุ'
                : 'ยังไม่ได้ประเมิน',
      levelLabelEn:
        barthel.level === 'social'
          ? 'Independent'
          : barthel.level === 'home_bound'
            ? 'Home-bound'
            : barthel.level === 'bed_bound'
              ? 'Bed-bound'
              : barthel.level === 'not_eligible'
                ? 'Not age-eligible'
                : 'Not assessed',
      redFlag: barthel.level === 'bed_bound' && helpNotAlways,
    },
    {
      code: 'C4',
      labelTh: 'การมีคนดูแล',
      labelEn: 'Caregiver support',
      level: data.helpWhenSick ?? 'not_assessed',
      levelLabelTh:
        data.helpWhenSick === 'always'
          ? 'มีประจำ'
          : data.helpWhenSick === 'sometimes'
            ? 'บางเวลา'
            : data.helpWhenSick === 'none'
              ? 'ไม่มี'
              : 'ยังไม่ได้ประเมิน',
      levelLabelEn:
        data.helpWhenSick === 'always'
          ? 'Regular'
          : data.helpWhenSick === 'sometimes'
            ? 'Sometimes'
            : data.helpWhenSick === 'none'
              ? 'None'
              : 'Not assessed',
      redFlag: false,
    },
    {
      code: 'C5',
      labelTh: 'การใช้ยาหลายชนิด',
      labelEn: 'Polypharmacy',
      level: data.medCount == null ? 'not_assessed' : data.medCount >= 10 ? 'L2' : data.medCount >= 5 ? 'L1' : 'L0',
      levelLabelTh: data.medCount == null ? 'ยังไม่ได้ประเมิน' : `${data.medCount} รายการ`,
      levelLabelEn: data.medCount == null ? 'Not assessed' : `${data.medCount} items`,
      redFlag: false,
    },
    {
      code: 'C6',
      labelTh: 'ทักษะการดูแลตัวเอง',
      labelEn: 'Self-care skill',
      level: data.selfcareAbility ?? 'not_assessed',
      levelLabelTh:
        data.selfcareAbility === 'none_needed'
          ? 'ไม่ต้องทำ'
          : data.selfcareAbility === 'can'
            ? 'ทำได้'
            : data.selfcareAbility === 'cannot'
              ? 'ทำไม่ได้/ไม่มั่นใจ'
              : 'ยังไม่ได้ประเมิน',
      levelLabelEn:
        data.selfcareAbility === 'none_needed'
          ? 'Not needed'
          : data.selfcareAbility === 'can'
            ? 'Capable'
            : data.selfcareAbility === 'cannot'
              ? 'Unable / unsure'
              : 'Not assessed',
      redFlag: false,
    },
    {
      code: 'C7',
      labelTh: 'ความจำ/การรู้คิด',
      labelEn: 'Memory / cognition',
      level: c7Level,
      levelLabelTh:
        c7Level === 'not_eligible'
          ? 'ยังไม่เข้าเกณฑ์'
          : c7Level === 'not_assessed'
            ? 'ยังไม่ได้ตอบ AD8'
            : c7Level,
      levelLabelEn:
        c7Level === 'not_eligible'
          ? 'Not yet eligible'
          : c7Level === 'not_assessed'
            ? 'AD8 not answered yet'
            : c7Level,
      redFlag: false,
    },
    {
      code: 'C8',
      labelTh: 'ความต้องการพยาบาลฟื้นฟู',
      labelEn: 'Nursing / rehab needs',
      level: 'not_assessed',
      levelLabelTh: 'ประเมินโดยแพทย์/พยาบาลที่สถานี',
      levelLabelEn: 'Assessed by clinician at the station',
      redFlag: false,
    },
    {
      code: 'C9',
      labelTh: 'สุขภาพจิต',
      labelEn: 'Mental health',
      level: c9.level,
      levelLabelTh: c9.level === 'not_assessed' ? 'ยังไม่ได้ประเมิน' : c9.level,
      levelLabelEn: c9.level === 'not_assessed' ? 'Not assessed' : c9.level,
      redFlag: false,
    },
    {
      code: 'C10',
      labelTh: 'บริการตามกำหนดและความเสี่ยงเฉพาะ',
      labelEn: 'Scheduled & risk-specific services',
      level: dmScreenDue || dueKeys.length > 0 ? 'L1' : 'L0',
      levelLabelTh: dmScreenDue || dueKeys.length > 0 ? 'มีรายการค้าง' : 'ไม่มีรายการค้าง',
      levelLabelEn: dmScreenDue || dueKeys.length > 0 ? 'Items due' : 'Nothing due',
      redFlag: false,
    },
  ];

  const planTimeWindow = items.reduce<TimeWindowCode>((fastest, item) => {
    return TIME_WINDOW_ORDER.indexOf(item.timeWindow) < TIME_WINDOW_ORDER.indexOf(fastest)
      ? item.timeWindow
      : fastest;
  }, 'U0');

  const signals: PlanSignals = {
    glucose: toSignal(pingpong.fbsColor ?? pingpong.hba1cColor),
    bp: toSignal(pingpong.bpColor),
    controlled: pingpong.color === 'dark_green',
    hasComplication: pingpong.hasComplication,
    fbs: pingpong.fbsUsable ? data.lastFbs : null,
    sbp: data.lastSbp,
    dbp: data.lastDbp,
    bmi,
    c9Level: c9.level,
    auditZone: audit.zone,
    eligibleForCognitiveScreen: cognition.eligible,
  };

  return {
    hasRedFlag: redFlags.length > 0,
    redFlags,
    planTimeWindow,
    characteristics,
    flags: flagsOut,
    items,
    signals,
    cognitive: cognition.summary,
    c1Status,
    selfReported: selfReportedReadings(input),
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Feature 4.2 ("Recommendation Engine"): a Targeted pathway strictly filters
 * output to that module's domain, plus any red-flag/critical items from the
 * Core Module regardless of domain. Whole Health returns everything.
 */
/** Rules (by id prefix) whose recommendations belong to each stand-alone module. */
export const MODULE_RULES: Record<TargetedModule, string[]> = {
  mental: ['CR-C9-'],
  memory: ['CR-C7-', 'CR-ELDER-'],
  lifestyle: ['CR-C10-SMK', 'CR-C10-ALC'],
  adl: ['CR-C3-', 'CR-C4-1', 'CR-C6-1', 'CR-C8-', 'CR-C1-3'],
  occupational: ['CR-C10-OCC'],
  vaccines: ['CR-C10-AGE', 'CR-C10-CHILD'],
  metabolic: ['CR-C1-1', 'CR-C1-2', 'CR-C2-', 'CR-C10-OB', 'CR-C10-DM'],
};

/** Assessment-only items (CR-NA) that belong to each module, by plan_item_key. */
const MODULE_ASSESS_KEYS: Record<TargetedModule, string[]> = {
  mental: [],
  memory: ['ad8_assess'],
  lifestyle: [],
  adl: [],
  occupational: [],
  vaccines: [],
  metabolic: ['bp', 'fbs', 'waist'],
};

export function itemBelongsToModule(item: CarePlanItem, module: TargetedModule): boolean {
  if (item.triggeredBy.some((rule) => MODULE_RULES[module].some((prefix) => rule.startsWith(prefix)))) return true;
  return item.triggeredBy.includes('CR-NA') && MODULE_ASSESS_KEYS[module].includes(item.key);
}

/**
 * Feature 4.2 ("Recommendation Engine"): a stand-alone module shows only that module's
 * recommendations, plus any same-day (U4) escalation regardless of module.
 * Whole Health returns everything.
 */
export function filterCarePlanForPathway(
  plan: CarePlan,
  pathway: 'whole' | 'targeted',
  targetedModule: TargetedModule | null,
): CarePlan {
  if (pathway === 'whole' || !targetedModule) return plan;
  const items = plan.items.filter((item) => itemBelongsToModule(item, targetedModule) || item.timeWindow === 'U4');
  const planTimeWindow = items.reduce<TimeWindowCode>(
    (fastest, item) =>
      TIME_WINDOW_ORDER.indexOf(item.timeWindow) < TIME_WINDOW_ORDER.indexOf(fastest) ? item.timeWindow : fastest,
    'U0',
  );
  return { ...plan, items, planTimeWindow };
}
