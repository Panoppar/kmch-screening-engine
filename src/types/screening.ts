// Domain types for the KMCH proactive screening PoC.
// Field names and value sets follow KMCH_Field_Screening_Form_v1.3_20261020
// and the characteristic/service codes (C1-C10, SV1-SV12) defined in
// KMCH_Risk_Screening_Care_Plan_IOC_v1.3 / KMCH_Screening_Criteria_for_Hospital_Review_v1.0.

export type Language = 'th' | 'en';

/** The two onboarding pathways required by the PoC. */
export type Pathway = 'whole' | 'targeted';

/** Targeted modules a user can request up front (subset exposed in the PoC). */
export type TargetedModule =
  | 'mental'
  | 'memory'
  | 'lifestyle'
  | 'adl'
  | 'occupational'
  | 'vaccines'
  | 'metabolic';

/** Where the BP / glucose / waist values came from. Only `station` values (sheet ค or MedHIS)
 * are used by the rules; `self_report` values are shown to staff as context (IOC L3, §2.1). */
export type MeasurementSource = 'self_report' | 'station';

export type Sex = 'male' | 'female';
export type YesNo = 'yes' | 'no';
export type YesNoUnknown = 'yes' | 'no' | 'unknown';

/** Conditions in parents or siblings (direct family). 'none' is exclusive. */
export type FamilyCondition =
  | 'none'
  | 'diabetes'
  | 'hypertension'
  | 'heart'
  | 'cancer'
  | 'thalassemia'
  | 'g6pd'
  | 'color_blind'
  | 'other';

export type PersonType = 'student' | 'staff' | 'general';
/** Treatment scheme (สิทธิการรักษา) - only used to explain costs, never in clinical rules. */
export type CoverageScheme = 'uc' | 'sss' | 'csmbs' | 'self' | 'unknown';
export type HelpWhenSick = 'always' | 'sometimes' | 'none';
export type SelfcareAbility = 'none_needed' | 'can' | 'cannot';
export type SmokingProduct = 'ecig' | 'tobacco';
export type TobaccoType = 'cigarette' | 'rolled' | 'yatang' | 'cigar' | 'pipe' | 'khilo' | 'other';
export type SmokingStatus = 'never' | 'former' | 'current';

/** `none` = the person explicitly answered "no chronic condition" (G1: an empty list means unanswered). */
export type ChronicGroup =
  | 'none'
  | 'diabetes'
  | 'hypertension'
  | 'ckd'
  | 'ihd'
  | 'stroke'
  | 'copd_asthma'
  | 'cancer'
  | 'other';

export type VaccineAffectingCondition = 'none' | 'immunocompromised' | 'asplenia' | 'thalassemia';

export type Complication = 'none' | 'eye' | 'kidney' | 'foot' | 'heart' | 'brain' | 'unknown';

export type SelfcareTask =
  | 'none'
  | 'insulin'
  | 'glucose_check'
  | 'bp_check'
  | 'wound_care'
  | 'tube_feeding'
  | 'other';

/** Where the person works (asked with the occupational-risk sheet). */
export type OccWorkSetting = 'factory' | 'agriculture' | 'construction' | 'healthcare' | 'service' | 'other';

/** Factory product group, matching the OCC-C1..C13 modules of the service-package sheet. */
export type OccIndustry =
  | 'plastic_rubber'
  | 'metal'
  | 'can_food_beverage'
  | 'chemical_paint_print'
  | 'textile_leather'
  | 'automotive'
  | 'electronics'
  | 'mineral_glass_cement'
  | 'wood_furniture'
  | 'auto_repair_laundry'
  | 'recycling_waste'
  | 'jewelry'
  | 'other_industry';

/** Which chemicals, when the person ticks "chemical" as an exposure. */
export type OccChemical =
  | 'herbicide'
  | 'insecticide'
  | 'fungicide_other_pesticide'
  | 'solvent_paint'
  | 'acid_alkali'
  | 'heavy_metal'
  | 'dust_silica'
  | 'welding_fume'
  | 'formaldehyde'
  | 'other_chemical';

export type OccPhysical = 'noise' | 'heat' | 'vibration' | 'cold';

/** AD8 answer: change from before because of thinking / memory, no change, or unsure. */
export type Ad8Response = 'yes_change' | 'no_change' | 'na_dont_know';

export type OccHazardCategory = 'none' | 'chemical' | 'biological' | 'radiation' | 'physical' | 'other_env';

export type EmployerRiskLevel = 'acceptable' | 'low' | 'medium' | 'high' | 'very_high' | 'unknown';

export interface ChildInCare {
  id: string;
  ageYears: number | null;
}

/** An older person (60+) the respondent looks after: kept for promotion only, never assessed by proxy. */
export interface ElderInCare {
  id: string;
  ageYears: number | null;
}

export type VaccineScreeningKey =
  | 'influenza'
  | 'td_tdap'
  | 'pneumococcal'
  | 'shingles'
  | 'hpv'
  | 'hepb'
  | 'cervical_cancer'
  | 'fit_colon'
  | 'oral_screening'
  | 'annual_dm_ht';

export interface VaccineScreeningRecord {
  key: VaccineScreeningKey;
  status: 'done' | 'never' | 'unknown';
  lastDate?: string;
}

/**
 * The step identifiers that make up the dynamic form flow.
 * `requiredSteps` in ScreeningState is always a subset+order of these,
 * computed by `computeRequiredSteps` every time a trigger-relevant field changes.
 */
export type StepId =
  | 'consent'
  | 'demographics'
  | 'history'
  | 'caregiver'
  | 'dependents'
  | 'module-basics'
  | 'vaccines'
  | 'anthro'
  | 'lifestyle'
  | 'triage-gates'
  | 'st5'
  | 'audit-full'
  | 'barthel-adl'
  | 'ad8-self'
  | 'occ-risk'
  | 'review';

/** Steps that belong to the mandatory Core Module (Feature 4, "Core Gateway"). */
export const CORE_STEPS: StepId[] = [
  'consent',
  'demographics',
  'history',
  'vaccines',
  'anthro',
  'lifestyle',
  'triage-gates',
  // Work is asked once, here: one hazard question for everyone, details only when exposed.
  'occ-risk',
  // Questions about other people (children / older people in the person's care)
  // come last, after every question about the person themselves.
  'dependents',
];

export interface ScreeningFormData {
  // --- Consent (field-v1.3 sheet ก §1) ---
  consentGiven: YesNo | null;

  // --- Demographics (field-v1.3 sheet ก §2) ---
  ageYears: number | null;
  sex: Sex | null;
  pregnant: YesNo | null;
  gestationalWeeks: number | null;
  personType: PersonType | null;
  /** Every scheme the person holds (they can have more than one); 'unknown' is exclusive. */
  coverageSchemes: CoverageScheme[];
  throughContract: YesNo | null;
  employerName: string;
  occupation: string;
  /** 5-digit postal code; area-level planning only (G6), never an individual risk input. */
  postalCode: string;
  /** DOPA CCAATT of the sub-district picked from the list filtered by postal code; null = not sure. */
  geoId: string | null;
  subdistrict: string;
  district: string;
  childrenInCare: ChildInCare[];

  // --- Health history (sheet ก §3) ---
  chronicConditions: ChronicGroup[];
  /** Free text for "other"; does not count as a chronic group until staff map it (IOC agreement 12). */
  chronicOtherText: string;
  vaccineAffectingConditions: VaccineAffectingCondition[];
  onDmHtMed: YesNo | null;
  dmHtFollowup6m: YesNo | null;
  complications: Complication[];
  complicationNewThisMonth: YesNo | null;
  /** Direct family (parents, siblings) history, multi-select. */
  familyHistory: FamilyCondition[];
  familyHistoryOther: string;
  /** Kept in step with familyHistory (diabetes chosen = yes, any other answer = no); used by Thai DRS. */
  familyHxDiabetes: YesNoUnknown | null;
  medCount: number | null;
  admit12m: number | null;
  er12m: number | null;

  // --- Caregiver & self-care (sheet ก §4) ---
  liveAlone: YesNo | null;
  helpWhenSick: HelpWhenSick | null;
  selfcareTasks: SelfcareTask[];
  selfcareAbility: SelfcareAbility | null;

  // --- Vaccine / screening history (sheet ก §5) ---
  vaccineHistory: VaccineScreeningRecord[];

  // --- Anthropometrics (sheet ก §6) ---
  weightKg: number | null;
  heightCm: number | null;
  /** Self-estimated in the portal (context only) unless measurementSource = 'station'. */
  waistCm: number | null;
  /** 'self_report' in the portal: waist/BP/glucose are kept for staff but not scored (IOC §2.1, L3). */
  measurementSource: MeasurementSource;
  /**
   * Optional "last known reading" block. The protocol has BP/glucose measured
   * at the staff station (sheet ค) or pulled from MedHIS, never self-reported
   * on the field form - but a digital self-service portal commonly lets a
   * returning patient volunteer their last known values so the engine can
   * give a provisional pingpong color ahead of the in-person visit.
   * Always tagged source=self_report and superseded by a station measurement.
   */
  lastFbs: number | null;
  lastFastingAtLeast8h: YesNo | null;
  lastHba1cPercent: number | null;
  lastSbp: number | null;
  lastDbp: number | null;
  /** Resting heart rate from the latest check-up (beats per minute). */
  lastHr: number | null;

  // --- Lifestyle: smoking + AUDIT-C (sheet ก §7) ---
  smoking: SmokingStatus | null;
  quitReady: YesNo | null;
  /** What the person smokes (current or former smokers). */
  smokingProducts: SmokingProduct[];
  /** Kinds of leaf tobacco, when smokingProducts includes 'tobacco'. */
  tobaccoTypes: TobaccoType[];
  /** AUDIT-C, 3 items, each 0-4 (sheet ก ข้อ 7.2 #1-3). */
  auditC: [number | null, number | null, number | null];


  // --- Triage gates that decide which extra sheets are handed out (sheet ก §9) ---
  adlGateAnswer: YesNo | null; // 9.1
  memoryGateAnswer: YesNo | 'unsure' | null; // 9.2
  workGateAnswer: 'not_working' | 'no_exposure' | 'exposed' | null; // 9.3

  // --- Mental health: ST-5 stress assessment (replaces 9Q / 8Q), 5 items 0-3 ---
  st5: number[]; // ST-5, length 5, scores 0-3, -1 = unanswered

  // --- ข2: AUDIT items 4-10, 7 items ---
  auditFull: number[]; // length 7, -1 = unanswered

  // --- ข3: Barthel ADL, 10 items ---
  barthelItems: number[]; // length 10, -1 = unanswered, scored per item's own max

  // --- ข4: occupational risk factors ---
  occJobTitle: string;
  occYears: number | null;
  occHazards: OccHazardCategory[];
  occRiskLevelEmployer: EmployerRiskLevel | null;
  occWorkSetting: OccWorkSetting | null;
  occIndustries: OccIndustry[];
  occIndustryOther: string;
  occChemicals: OccChemical[];
  occChemicalOther: string;
  occPhysical: OccPhysical[];

  // --- Cognitive module (Cognitive Screening Spec v1.0) ---
  /** Looks after someone aged 60+ (promotion only - nobody answers for them). */
  elderInCare: YesNo | null;
  eldersInCare: ElderInCare[];
  /** The person's own AD8, only when they report a memory concern; cut-off >= 2. */
  ad8Self: Array<Ad8Response | null>;
}

export interface OnboardingState {
  pathway: Pathway | null;
  targetedModule: TargetedModule | null;
}

export interface ScreeningState extends OnboardingState {
  data: ScreeningFormData;
  requiredSteps: StepId[];
  currentStepIndex: number;
  submitted: boolean;
}

// ---------- Recommendation engine output ----------

export type ClinicalDomain =
  | 'chronic'
  | 'mental'
  | 'adl'
  | 'lifestyle'
  | 'preventive'
  | 'pediatric'
  | 'care_coordination'
  | 'other';

export type TimeWindowCode = 'U0' | 'U1' | 'U2' | 'U3' | 'U4';

export const TIME_WINDOW_ORDER: TimeWindowCode[] = ['U4', 'U3', 'U2', 'U1', 'U0'];

export type CharacteristicCode =
  | 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6' | 'C7' | 'C8' | 'C9' | 'C10';

export interface CharacteristicResult {
  code: CharacteristicCode;
  labelTh: string;
  labelEn: string;
  level: string; // e.g. 'S2' | 'white' | 'home_bound' | 'not_assessed' | 'not_eligible'
  levelLabelTh: string;
  levelLabelEn: string;
  redFlag: boolean;
}

export interface RiskFlag {
  code: string;
  labelTh: string;
  labelEn: string;
  valueTh: string;
  valueEn: string;
}

/**
 * One sub-service of the plan (IOC P8): the same `key` coming from several
 * rules is a single item with the fastest window and every triggering rule.
 */
export interface CarePlanItem {
  id: string;
  /** plan_item_key, looked up in data/planItems.ts */
  key: string;
  svCode: string; // SV1-SV12
  /** Distinguishes repeated per-person items (one per child in care). */
  instance?: string;
  timeWindow: TimeWindowCode;
  intervalTh: string;
  intervalEn: string;
  triggeredBy: string[]; // rule_ids, kept for traceability (G3 / AC5)
  domains: ClinicalDomain[];
  /** Child's age for per-child items (CR-C10-CHILD). */
  param?: number;
}

/** Staff view of the person's own cognitive screening (paths B-E). */
export interface CognitiveSummary {
  level: 'not_eligible' | 'not_assessed' | 'L0' | 'L1';
  ad8Self: number | null;
}

/** Raw colour/level of each component, kept so the patient wording can be specific. */
export interface PlanSignals {
  glucose: 'normal' | 'slightly_high' | 'high' | 'very_high' | 'not_assessed';
  bp: 'normal' | 'slightly_high' | 'high' | 'very_high' | 'not_assessed';
  /** On treatment and inside target range. */
  controlled: boolean;
  hasComplication: boolean;
  fbs: number | null;
  sbp: number | null;
  dbp: number | null;
  bmi: number | null;
  c9Level: string;
  auditZone: string;
  eligibleForCognitiveScreen: boolean;
}

export interface SelfReportedReadings {
  waistCm: number | null;
  fbs: number | null;
  fasting: YesNo | null;
  hba1c: number | null;
  sbp: number | null;
  dbp: number | null;
}

export interface RedFlagAlert {
  code: string;
  messageTh: string;
  messageEn: string;
  ruleId: string;
}

export interface CarePlan {
  hasRedFlag: boolean;
  redFlags: RedFlagAlert[];
  planTimeWindow: TimeWindowCode;
  characteristics: CharacteristicResult[];
  flags: RiskFlag[];
  items: CarePlanItem[];
  signals: PlanSignals;
  cognitive: CognitiveSummary;
  c1Status: 'S0' | 'S1' | 'S2' | 'S3' | 'S4';
  /** Values the person typed in the portal; context for staff only, never scored. */
  selfReported: SelfReportedReadings | null;
  generatedAt: string;
}
