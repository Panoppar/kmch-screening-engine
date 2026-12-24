// Threshold tables mirroring ref/*.csv described in the IOC document.
// Kept as plain data so the clinical engine (utils/carePlanEngine.ts) stays
// rule-driven instead of hard-coding numbers inline.

export type PingpongColor =
  | 'white' | 'light_green' | 'dark_green' | 'yellow' | 'orange' | 'red' | 'black' | 'not_assessed';

/** ref/pingpong_thresholds.csv - FBS/BP cut points (HbA1c refines yellow-red). */
export const PINGPONG_THRESHOLDS = {
  white: { fbsMax: 99, sbpMax: 119, dbpMax: 79 },
  lightGreen: { fbsMax: 125, sbpMax: 139, dbpMax: 89 },
  // darkGreen reuses lightGreen range but implies "on medication" (handled in engine)
  yellow: { fbsMax: 154, sbpMax: 159, dbpMax: 99, hba1cMax: 7 },
  orange: { fbsMax: 182, sbpMax: 179, dbpMax: 109, hba1cMax: 8 },
  // red: fbs >=183 or bp >=180/110 or hba1c > 8
};

export const BARTHEL_BANDS = {
  bedBoundMax: 4,
  homeBoundMax: 11,
  // 12-20 = social
};

/** AUDIT Zone I-IV (10-item total), WHO Brief Intervention manual [R72]. */
export const AUDIT_ZONES = {
  zoneIMax: 7,
  zoneIIMax: 15,
  zoneIIIMax: 19,
  // zone IV = 20-40
};

export const AUDIT_C_GATE = { male: 4, female: 3 };

/** ST-5 (Department of Mental Health): 0-4 low, 5-7 moderate, 8-9 high, 10-15 highest. */
export const ST5_BANDS = {
  lowMax: 4,
  moderateMax: 7,
};

/** Thai Diabetes Risk Score weights [R69 table 1 p.16]. */
export function scoreAgeForDrs(age: number): number {
  if (age < 35) return 0;
  if (age < 45) return 1;
  if (age <= 49) return 2;
  if (age <= 59) return 3;
  return 4;
}

export function scoreBmiForDrs(bmi: number): number {
  if (bmi < 23) return 0;
  if (bmi < 27.5) return 1;
  return 3;
}

export function scoreWhtrForDrs(whtr: number): number {
  if (whtr <= 0.5) return 0;
  if (whtr <= 0.6) return 3;
  return 5;
}

export function scoreBpForDrs(sbp: number | null, dbp: number | null): number {
  if (sbp == null || dbp == null) return 0;
  if (sbp >= 140 || dbp >= 90) return 4;
  if (sbp >= 120 || dbp >= 90) return 2;
  return 0;
}

export const OCC_HAZARD_LABELS: Record<string, { th: string; en: string }> = {
  none: { th: 'ไม่มีข้อใดเลย', en: 'None of these' },
  chemical: { th: 'สารเคมีอันตราย', en: 'Hazardous chemicals' },
  biological: { th: 'จุลชีวันเป็นพิษ', en: 'Biological hazards' },
  radiation: { th: 'กัมมันตภาพรังสี', en: 'Radiation' },
  physical: { th: 'ความร้อน/เย็น/สั่นสะเทือน/เสียง', en: 'Heat/cold/vibration/noise' },
  other_env: { th: 'สภาพแวดล้อมอื่นที่อาจเป็นอันตราย', en: 'Other hazardous environment' },
};

export const VACCINE_LABELS: Record<string, { th: string; en: string }> = {
  influenza: { th: 'วัคซีนไข้หวัดใหญ่ (ปีนี้)', en: 'Influenza vaccine (this year)' },
  td_tdap: { th: 'วัคซีนบาดทะยัก-คอตีบ (ภายใน 10 ปี)', en: 'Tetanus-diphtheria booster (within 10 years)' },
  pneumococcal: { th: 'วัคซีนปอดอักเสบ', en: 'Pneumonia vaccine' },
  shingles: { th: 'วัคซีนงูสวัด', en: 'Shingles vaccine' },
  hpv: { th: 'วัคซีน HPV (ป้องกันมะเร็งปากมดลูก)', en: 'HPV vaccine (cervical cancer prevention)' },
  hepb: { th: 'วัคซีนตับอักเสบบี', en: 'Hepatitis B vaccine' },
  cervical_cancer: { th: 'ตรวจมะเร็งปากมดลูก (ภายใน 5 ปี)', en: 'Cervical cancer test (within 5 years)' },
  fit_colon: { th: 'ตรวจหาเลือดแฝงในอุจจาระ (ภายใน 1 ปี)', en: 'Hidden blood in stool test (within 1 year)' },
  oral_screening: { th: 'ตรวจสุขภาพช่องปากกับทันตแพทย์ (ภายใน 1 ปี)', en: 'Dental check-up (within 1 year)' },
  annual_dm_ht: { th: 'ตรวจน้ำตาล/ความดันประจำปี', en: 'Yearly blood sugar / blood pressure check' },
};
