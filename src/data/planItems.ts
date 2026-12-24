// Care-plan sub-services (IOC v1.3.1 §4.3.1 `plan_item_key`) and how each one
// is delivered at KMCH (Display Spec v0.2 §3.1 `sv_kmch_map`). Prices and the
// clinic / lab names are NOT copied here: `serviceIds` point at rows of the
// hospital's own service sheet (data/kmchServiceSheet.ts, from the Excel file),
// so a price change in the Excel is the only edit needed.

import type { CoverageScheme } from '../types/screening';
import { CERT_ITEMS, OCCUPATION_ITEMS } from './occupationItems';

export interface Bi {
  th: string;
  en: string;
}

/** S9 - how the hospital can deliver the item. */
export type Availability = 'available' | 'referral' | 'unconfirmed' | 'package_only' | 'station';

export const AVAILABILITY_LABEL: Record<Availability, Bi> = {
  available: { th: 'มีที่ KMCH', en: 'At KMCH' },
  station: { th: 'ทำที่จุดคัดกรอง', en: 'At screening point' },
  referral: { th: 'ส่งต่อ', en: 'Referral' },
  unconfirmed: { th: 'กำลังตรวจสอบ', en: 'Being confirmed' },
  package_only: { th: 'เฉพาะในโปรแกรมตรวจสุขภาพ', en: 'Within health programmes' },
};

/** Items of the same card are shown together (Display Spec D3a). */
export type CardKey =
  | 'checkup'
  | 'chronic'
  | 'memory'
  | 'cert'
  | 'care'
  | 'pharm'
  | 'selfcare'
  | 'rehab'
  | 'mental'
  | 'vaccine'
  | 'screening'
  | 'smoking'
  | 'alcohol'
  | 'occ'
  | 'child'
  | 'assess';

export interface PlanItemDef {
  key: string;
  sv: string;
  card: CardKey;
  /** `advice` items are campaign messages, listed under "health tips" instead of a card. */
  kind?: 'card' | 'advice';
  /** Plain-language name of what to do / get tested. */
  name: Bi;
  availability: Availability;
  /** Rows of the hospital service sheet that deliver this item (price = sum). */
  serviceIds?: string[];
  /** Place text when it is not simply a KMCH lab / clinic (e.g. the screening point). */
  where?: Bi;
  referralTo?: Bi;
  /** Where the person is seen if the result is abnormal (IOC §4.5). */
  secondTier?: Bi;
  tip?: Bi;
  /** Shown instead of a computed price (e.g. per-dose vaccines). */
  priceText?: Bi;
  /** Hotlines etc. */
  freeOfCharge?: boolean;
  /** Done during the visit of another item, so no separate cost. */
  sameVisitAs?: string;
  /** Item-level sensitivity for notification wording (D10). */
  sensitive?: boolean;
  /** Schemes that typically cover it. Which KMCH units are providers is unconfirmed (Q6). */
  schemeCovered?: { schemes: CoverageScheme[]; onlyIfChronic?: boolean };
  /** Free under the annual influenza campaign for the 7 risk groups. */
  freeProgram?: 'flu';
}

const LAB_WHERE: Bi = { th: 'ห้องปฏิบัติการ KMCH', en: 'KMCH laboratory' };
const STATION_WHERE: Bi = {
  th: 'จุดคัดกรองเมื่อมาโรงพยาบาล',
  en: 'Screening point when you visit the hospital',
};
const PUBLIC_SCHEMES: CoverageScheme[] = ['uc', 'sss', 'csmbs'];
const COMMUNITY_REFERRAL: Bi = {
  th: 'ศูนย์บริการสาธารณสุข / รพ.สต. ใกล้บ้าน',
  en: 'Community health center near your home',
};

function def(item: PlanItemDef): [string, PlanItemDef] {
  return [item.key, item];
}

export const PLAN_ITEMS: Record<string, PlanItemDef> = Object.fromEntries([
  // ---- Check-up basics ----
  def({
    key: 'bp',
    sv: 'SV1',
    card: 'checkup',
    name: { th: 'วัดความดันโลหิต', en: 'Blood pressure check' },
    availability: 'station',
    serviceIds: ['SCR-00'],
    where: STATION_WHERE,
  }),
  def({
    key: 'waist',
    sv: 'SV1',
    card: 'checkup',
    name: { th: 'วัดรอบเอว', en: 'Waist measurement' },
    availability: 'station',
    serviceIds: ['SCR-00'],
    where: STATION_WHERE,
  }),
  def({
    key: 'fbs',
    sv: 'SV1',
    card: 'checkup',
    name: { th: 'ตรวจน้ำตาลในเลือด (งดอาหาร 8 ชั่วโมง)', en: 'Blood sugar test (fast for 8 hours)' },
    availability: 'available',
    serviceIds: ['LAB-01'],
    where: LAB_WHERE,
    tip: { th: 'งดอาหารและเครื่องดื่มที่มีน้ำตาลตั้งแต่คืนก่อนมาตรวจ', en: 'No food or sugary drinks from the night before' },
    schemeCovered: { schemes: PUBLIC_SCHEMES, onlyIfChronic: true },
  }),
  def({
    key: 'lipid',
    sv: 'SV1',
    card: 'checkup',
    name: { th: 'ตรวจไขมันในเลือด (4 รายการ)', en: 'Blood fat (cholesterol) panel – 4 tests' },
    availability: 'available',
    serviceIds: ['LAB-03', 'LAB-04', 'LAB-05', 'LAB-06'],
    where: LAB_WHERE,
    schemeCovered: { schemes: PUBLIC_SCHEMES, onlyIfChronic: true },
  }),
  def({
    key: 'ogtt_or_a1c',
    sv: 'SV1',
    card: 'checkup',
    name: {
      th: 'ตรวจน้ำตาลเพิ่มเติมแบบละเอียด (น้ำตาลสะสม HbA1c หรือดื่มน้ำตาลแล้วเจาะเลือด)',
      en: 'Detailed sugar test (HbA1c, or glucose-drink test)',
    },
    availability: 'available',
    serviceIds: ['LAB-02'],
    where: LAB_WHERE,
  }),
  def({
    key: 'home_bp',
    sv: 'SV1',
    card: 'checkup',
    name: { th: 'วัดความดันที่บ้านเป็นประจำ (ถ้ามีเครื่องวัด)', en: 'Check your blood pressure at home regularly' },
    availability: 'station',
    where: { th: 'ที่บ้าน — เจ้าหน้าที่สอนวิธีวัดที่จุดคัดกรอง', en: 'At home – staff can show you how at the screening point' },
    freeOfCharge: true,
  }),

  // ---- Chronic disease follow-up ----
  def({
    key: 'chronic_followup',
    sv: 'SV4',
    card: 'chronic',
    name: { th: 'พบแพทย์ที่คลินิกอายุรศาสตร์', en: 'See a doctor at the Internal Medicine clinic' },
    availability: 'available',
    serviceIds: ['CLN-04'],
    tip: { th: 'นำยาทุกชนิดที่ใช้อยู่มาด้วย แพทย์จะทบทวนยาให้', en: 'Bring every medicine you take so the doctor can review them' },
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),
  def({
    key: 'hba1c',
    sv: 'SV4',
    card: 'chronic',
    name: { th: 'ตรวจน้ำตาลสะสม (HbA1c)', en: 'Long-term blood sugar test (HbA1c)' },
    availability: 'available',
    serviceIds: ['LAB-02'],
    where: LAB_WHERE,
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),
  def({
    key: 'eye_exam',
    sv: 'SV4',
    card: 'chronic',
    name: { th: 'ตรวจจอประสาทตา', en: 'Retina (eye) check' },
    availability: 'unconfirmed',
  }),
  def({
    key: 'foot_exam',
    sv: 'SV4',
    card: 'chronic',
    name: { th: 'ตรวจเท้า', en: 'Foot check' },
    availability: 'available',
    serviceIds: ['CLN-04'],
    sameVisitAs: 'chronic_followup',
  }),
  def({
    key: 'kidney_check',
    sv: 'SV4',
    card: 'chronic',
    name: { th: 'ตรวจไตแบบละเอียด (โปรตีนรั่วในปัสสาวะ)', en: 'Detailed kidney check (urine protein)' },
    availability: 'unconfirmed',
  }),

  // ---- Specialist referral by organ (SV5) ----
  def({
    key: 'spec_heart',
    sv: 'SV5',
    card: 'chronic',
    name: { th: 'พบแพทย์โรคหัวใจ', en: 'See a heart specialist' },
    availability: 'available',
    serviceIds: ['CLN-05'],
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),
  def({
    key: 'spec_kidney',
    sv: 'SV5',
    card: 'chronic',
    name: { th: 'พบแพทย์โรคไต', en: 'See a kidney specialist' },
    availability: 'available',
    serviceIds: ['CLN-12'],
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),
  def({
    key: 'spec_neuro',
    sv: 'SV5',
    card: 'chronic',
    name: { th: 'พบแพทย์โรคสมองและหลอดเลือดสมอง', en: 'See a brain / stroke specialist' },
    availability: 'available',
    serviceIds: ['CLN-02'],
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),
  def({
    key: 'spec_lung',
    sv: 'SV5',
    card: 'chronic',
    name: { th: 'พบแพทย์โรคปอด', en: 'See a lung specialist' },
    availability: 'available',
    serviceIds: ['CLN-11'],
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),

  // ---- Care coordination, medicines, skills, rehab ----
  def({
    key: 'care_coordination',
    sv: 'SV10',
    card: 'care',
    name: { th: 'ทีมดูแลต่อเนื่อง / เยี่ยมบ้าน', en: 'Continuing-care team / home visit' },
    availability: 'referral',
    referralTo: COMMUNITY_REFERRAL,
  }),
  def({
    key: 'pharmacist_review',
    sv: 'SV6',
    card: 'pharm',
    name: { th: 'เภสัชกรทบทวนยาที่ใช้ทั้งหมด', en: 'Pharmacist review of all your medicines' },
    availability: 'unconfirmed',
    tip: { th: 'นำยา สมุนไพร และอาหารเสริมทุกชนิดมาด้วย', en: 'Bring all medicines, herbs and supplements' },
  }),
  def({
    key: 'selfcare_training',
    sv: 'SV11',
    card: 'selfcare',
    name: { th: 'พยาบาลสอนวิธีดูแลตนเองที่บ้าน', en: 'Nurse teaches you home-care skills' },
    availability: 'unconfirmed',
  }),
  def({
    key: 'rehab',
    sv: 'SV7',
    card: 'rehab',
    name: { th: 'เวชศาสตร์ฟื้นฟูและกายภาพบำบัด', en: 'Rehabilitation and physiotherapy' },
    availability: 'available',
    serviceIds: ['CLN-06', 'CLN-07'],
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),

  // ---- Mental health (sensitive wording, D10) ----
  def({
    key: 'mood_recheck',
    sv: 'SV1',
    card: 'mental',
    name: { th: 'ทำแบบประเมินอารมณ์ซ้ำ', en: 'Repeat the mood check' },
    availability: 'station',
    where: STATION_WHERE,
    sensitive: true,
  }),
  def({
    key: 'counseling',
    sv: 'SV8',
    card: 'mental',
    name: { th: 'พูดคุยกับผู้ให้คำปรึกษา', en: 'Talk with a counselor' },
    availability: 'available',
    serviceIds: ['CLN-08'],
    sensitive: true,
  }),
  def({
    key: 'psychiatry',
    sv: 'SV8',
    card: 'mental',
    name: { th: 'พบแพทย์ที่คลินิกสุขภาพจิต', en: 'See a doctor at the mental-health clinic' },
    availability: 'available',
    serviceIds: ['CLN-14'],
    sensitive: true,
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),
  def({
    key: 'mental_hotline',
    sv: 'SV8',
    card: 'mental',
    name: { th: 'สายด่วนสุขภาพจิต 1323 (ตลอด 24 ชั่วโมง)', en: 'Mental Health Hotline 1323 (24 hours)' },
    availability: 'referral',
    referralTo: { th: 'กรมสุขภาพจิต โทร 1323', en: 'Department of Mental Health – call 1323' },
    freeOfCharge: true,
    sensitive: true,
  }),

  // ---- Vaccines (price = sheet row; campaign handled in coverage) ----
  def({
    key: 'flu_vaccine',
    sv: 'SV3',
    card: 'vaccine',
    name: { th: 'วัคซีนไข้หวัดใหญ่ (ปีละ 1 เข็ม)', en: 'Influenza vaccine (once a year)' },
    availability: 'available',
    serviceIds: ['VAC-04'],
    freeProgram: 'flu',
  }),
  def({
    key: 'pneumo_vaccine',
    sv: 'SV3',
    card: 'vaccine',
    name: { th: 'วัคซีนปอดอักเสบ (เลือก 1 ชนิดตามคำแนะนำแพทย์)', en: 'Pneumonia vaccine (type chosen with your doctor)' },
    availability: 'available',
    serviceIds: ['VAC-01', 'VAC-02'],
    priceText: { th: '2,500 หรือ 1,600 บาท ตามชนิดวัคซีน', en: '2,500 or 1,600 baht depending on the vaccine' },
  }),
  def({
    key: 'shingles_vaccine',
    sv: 'SV3',
    card: 'vaccine',
    name: { th: 'วัคซีนงูสวัด (2 เข็ม ห่างกัน 2–6 เดือน)', en: 'Shingles vaccine (2 doses, 2–6 months apart)' },
    availability: 'available',
    serviceIds: ['VAC-07'],
    priceText: { th: '5,500 บาทต่อเข็ม', en: '5,500 baht per dose' },
  }),
  def({
    key: 'td_vaccine',
    sv: 'SV3',
    card: 'vaccine',
    name: { th: 'วัคซีนบาดทะยัก-คอตีบ-ไอกรน (กระตุ้นทุก 10 ปี)', en: 'Tetanus-diphtheria-pertussis booster (every 10 years)' },
    availability: 'available',
    serviceIds: ['VAC-12'],
  }),
  def({
    key: 'hpv_vaccine',
    sv: 'SV3',
    card: 'vaccine',
    name: { th: 'วัคซีน HPV (ป้องกันมะเร็งปากมดลูก)', en: 'HPV vaccine (cervical cancer prevention)' },
    availability: 'available',
    serviceIds: ['VAC-05'],
    priceText: { th: '5,500 บาทต่อเข็ม', en: '5,500 baht per dose' },
  }),
  def({
    key: 'hepb_vaccine',
    sv: 'SV3',
    card: 'vaccine',
    name: { th: 'วัคซีนตับอักเสบบี', en: 'Hepatitis B vaccine' },
    availability: 'available',
    serviceIds: ['VAC-09'],
    priceText: { th: '500 บาทต่อเข็ม', en: '500 baht per dose' },
  }),

  // ---- Screening by age / sex ----
  def({
    key: 'stool_occult',
    sv: 'SV1',
    card: 'screening',
    name: { th: 'ตรวจหาเลือดแฝงในอุจจาระ (คัดกรองมะเร็งลำไส้)', en: 'Hidden blood in stool test (bowel cancer screening)' },
    availability: 'available',
    serviceIds: ['PTH-06'],
    where: LAB_WHERE,
    secondTier: {
      th: 'ศูนย์ส่องกล้องและโรคทางเดินอาหาร KMCH',
      en: 'KMCH Endoscopy & Gastroenterology Center',
    },
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),
  def({
    key: 'cervical_screen',
    sv: 'SV1',
    card: 'screening',
    name: { th: 'ตรวจคัดกรองมะเร็งปากมดลูก (Pap smear)', en: 'Cervical cancer screening (Pap smear)' },
    availability: 'available',
    serviceIds: ['PTH-05'],
    secondTier: { th: 'คลินิกสูติ-นรีเวช KMCH', en: 'KMCH Obstetrics & Gynecology clinic' },
  }),
  def({
    key: 'mammogram',
    sv: 'SV1',
    card: 'screening',
    name: { th: 'แมมโมแกรมและอัลตราซาวด์เต้านม', en: 'Mammogram and breast ultrasound' },
    availability: 'available',
    serviceIds: ['IMG-02'],
    secondTier: { th: 'แพทย์จะส่งต่อพบศัลยแพทย์เต้านม', en: 'Your doctor will refer you to a breast surgeon' },
  }),
  def({
    key: 'oral_exam',
    sv: 'SV1',
    card: 'screening',
    name: { th: 'ตรวจสุขภาพช่องปาก', en: 'Oral health check' },
    availability: 'available',
    serviceIds: ['CLN-09'],
  }),

  // ---- Behaviour (smoking / alcohol) ----
  def({
    key: 'smoking_advice',
    sv: 'SV1',
    card: 'smoking',
    name: { th: 'รับคำแนะนำเรื่องการเลิกบุหรี่ (ทุกครั้งที่มารับบริการ)', en: 'Advice on quitting smoking (every visit)' },
    availability: 'station',
    where: STATION_WHERE,
  }),
  def({
    key: 'quit_plan',
    sv: 'SV1',
    card: 'smoking',
    name: { th: 'ตั้งวันเลิกบุหรี่และรับคำปรึกษา', en: 'Set a quit date and get counseling' },
    availability: 'station',
    where: STATION_WHERE,
  }),
  def({
    key: 'quitline',
    sv: 'SV1',
    card: 'smoking',
    name: { th: 'สายด่วนเลิกบุหรี่ 1600', en: 'Quit-smoking hotline 1600' },
    availability: 'referral',
    referralTo: { th: 'สายด่วนเลิกบุหรี่ โทร 1600', en: 'Quitline – call 1600' },
    freeOfCharge: true,
  }),
  def({
    key: 'alcohol_advice',
    sv: 'SV1',
    card: 'alcohol',
    name: { th: 'รับคำปรึกษาเรื่องการดื่มเครื่องดื่มแอลกอฮอล์', en: 'Advice about drinking alcohol' },
    availability: 'station',
    where: STATION_WHERE,
    sensitive: true,
  }),
  def({
    key: 'alcohol_treatment',
    sv: 'SV8',
    card: 'alcohol',
    name: { th: 'พบแพทย์เพื่อประเมินและดูแลเรื่องการดื่ม', en: 'See a doctor to assess and support your drinking' },
    availability: 'available',
    serviceIds: ['CLN-14'],
    sensitive: true,
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),

  // ---- Campaign messages (no card) ----
  def({
    key: 'breast_awareness',
    sv: 'SV1',
    card: 'screening',
    kind: 'advice',
    name: {
      // DMS guideline 2565: clinical breast exam 30-39 every 3 years, 40-60 yearly, 60+ by risk.
      th: 'ตรวจเต้านมด้วยตนเองทุกเดือน · ให้แพทย์หรือพยาบาลตรวจเต้านม อายุ 30–39 ปีทุก 3 ปี อายุ 40–60 ปีปีละครั้ง · ถ้าคลำพบก้อนหรือมีสิ่งผิดปกติ ให้มาพบแพทย์',
      en: 'Check your breasts every month · have a doctor or nurse examine them every 3 years at 30–39 and yearly at 40–60 · see a doctor if you feel a lump or notice a change',
    },
    availability: 'station',
    where: { th: 'ส่งทาง LINE เป็นระยะ', en: 'Sent by LINE from time to time' },
    secondTier: { th: 'แพทย์จะพิจารณาแมมโมแกรม/อัลตราซาวด์เต้านมถ้าจำเป็น', en: 'Your doctor will decide on a mammogram / breast ultrasound if needed' },
  }),
  def({
    key: 'lifestyle_advice',
    sv: 'SV1',
    card: 'checkup',
    kind: 'advice',
    name: { th: 'คำแนะนำเรื่องอาหารและการออกกำลังกาย', en: 'Food and exercise tips' },
    availability: 'station',
    where: { th: 'ส่งทาง LINE เป็นระยะ', en: 'Sent by LINE from time to time' },
  }),
  def({
    key: 'alcohol_edu',
    sv: 'SV1',
    card: 'alcohol',
    kind: 'advice',
    name: { th: 'ความรู้เรื่องการดื่มอย่างปลอดภัย', en: 'Safe-drinking information' },
    availability: 'station',
    where: { th: 'ส่งทาง LINE เป็นระยะ', en: 'Sent by LINE from time to time' },
    sensitive: true,
  }),

  // ---- Children in your care ----
  def({
    key: 'child_care',
    sv: 'SV12',
    card: 'child',
    name: { th: 'วัคซีนตามอายุและตรวจพัฒนาการ', en: 'Age-appropriate vaccines and development check' },
    availability: 'available',
    serviceIds: ['CLN-10'],
  }),

  ...OCCUPATION_ITEMS.map(def),
  ...CERT_ITEMS.map(def),

  // ---- "Complete the assessment" items (G1) ----
  def({
    key: 'ad8_assess',
    sv: 'SV9',
    card: 'memory',
    name: { th: 'ตอบแบบสอบถามความจำ 8 ข้อ (ประมาณ 3 นาที)', en: 'Answer the 8-question memory questionnaire (about 3 minutes)' },
    availability: 'station',
    where: STATION_WHERE,
    sensitive: true,
  }),
  def({
    key: 'memory_clinic',
    sv: 'SV9',
    card: 'memory',
    name: { th: 'พบแพทย์ที่คลินิกความจำ', en: 'See a doctor at the memory clinic' },
    availability: 'available',
    serviceIds: ['CLN-15'],
    sensitive: true,
    schemeCovered: { schemes: PUBLIC_SCHEMES },
  }),
  def({
    key: 'caregiver_info',
    sv: 'SV1',
    card: 'memory',
    kind: 'advice',
    name: { th: 'เกร็ดการดูแลผู้สูงอายุ', en: 'Tips for caring for an older person' },
    availability: 'station',
    where: { th: 'ส่งทาง LINE เป็นระยะ', en: 'Sent by LINE from time to time' },
  }),
  def({
    key: 'nurse_assess',
    sv: 'SV10',
    card: 'assess',
    name: { th: 'พยาบาลประเมินความต้องการการดูแลเพิ่มเติม', en: 'Nurse assesses any extra care you need' },
    availability: 'station',
    where: STATION_WHERE,
  }),
]);

export const CARD_ORDER: CardKey[] = [
  'chronic',
  'care',
  'pharm',
  'selfcare',
  'rehab',
  'mental',
  'memory',
  'checkup',
  'assess',
  'occ',
  'cert',
  'vaccine',
  'screening',
  'smoking',
  'alcohol',
  'child',
];

/** Cards whose heading is fixed instead of coming from the triggering rule. */
export const CARD_FIXED_TITLE: Partial<Record<CardKey, Bi>> = {
  vaccine: { th: 'วัคซีนตามช่วงอายุ', en: 'Vaccines for your age' },
  screening: { th: 'ตรวจคัดกรองตามช่วงอายุและเพศ', en: 'Screening tests for your age and sex' },
};

export const SCHEME_LABELS: Record<CoverageScheme, Bi> = {
  uc: { th: 'บัตรทอง (UC)', en: 'Universal Coverage (gold card)' },
  sss: { th: 'ประกันสังคม', en: 'Social Security' },
  csmbs: { th: 'ข้าราชการ/รัฐวิสาหกิจ', en: 'Civil servant / state enterprise' },
  self: { th: 'จ่ายเอง', en: 'Self-pay' },
  unknown: { th: 'ยังไม่ทราบสิทธิ', en: 'Not sure' },
};
