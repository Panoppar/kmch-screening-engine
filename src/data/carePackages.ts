// Display Spec v0.2 §3.3 `package_contents.csv`, extended with the draft
// packages of KMCH_Service_Packages_Draft_v0.3_20261030.xlsx ("สรุปแพ็กเกจ").
// The hospital's four age programmes (PKG-U30 / PKG-2039 / PKG-4049 / PKG-50UP) have
// a real KMCH price and test list: the request form of the health-check clinic
// (แบบฟอร์มขอรับบริการตรวจสุขภาพตามช่วงวัย, 27/5/2569) and the hospital leaflets. Every other package uses the workbook's
// ราคาเสนอ (draft, 20% bundle discount) and is shown as a draft price.
// Contents list only the items counted in the package (column "นับในแพ็กเกจ" = Y).
// Who each package is recommended for lives in utils/packageRecommendation.ts.
// FW-MOPH (migrant-worker check) is left out: the portal does not ask nationality.

import type { OccIndustry } from '../types/screening';
import type { Bi } from './planItems';

export interface PackageContent {
  /** Item name in the programme. */
  key: string;
  name: Bi;
  /** plan_item_key this programme item already covers, if any. */
  covers?: string;
}

const c = (key: string, th: string, en: string, covers?: string): PackageContent => ({
  key,
  name: { th, en },
  covers,
});

// ---- shared items ----
const PE = c('pe', 'ตรวจร่างกายโดยแพทย์', 'Physical exam by a doctor');
const VS = c('vitals', 'วัดความดัน น้ำหนัก ส่วนสูง รอบเอว', 'Blood pressure, weight, height, waist', 'bp');
const VA = c('va', 'วัดสายตา', 'Vision test');
const CXR = c('cxr', 'เอกซเรย์ทรวงอก', 'Chest X-ray');
const CBC = c('cbc', 'ตรวจเม็ดเลือด', 'Blood count');
const FBS = c('fbs', 'น้ำตาลในเลือด', 'Blood sugar', 'fbs');
const CHOL = c('lipid', 'ไขมันในเลือด (คอเลสเตอรอล)', 'Blood fats (cholesterol)', 'lipid');
const HDL = c('hdl', 'ไขมันดี (HDL)', 'Good cholesterol (HDL)');
const UA = c('ua', 'ตรวจปัสสาวะ', 'Urine test');
const RENAL = c('renal', 'ตรวจการทำงานของไต', 'Kidney function', 'kidney_check');
const OCCULT = c('stool_occult', 'เลือดแฝงในอุจจาระ', 'Hidden blood in stool', 'stool_occult');
const CERT = c('cert', 'ออกใบรับรองแพทย์', 'Medical certificate');
const FLU = c('flu', 'วัคซีนไข้หวัดใหญ่', 'Influenza vaccine', 'flu_vaccine');

// ---- KMCH's existing age programmes (unchanged) ----
const BASE: PackageContent[] = [
  PE,
  VA,
  CXR,
  CBC,
  FBS,
  CHOL,
  c('lft', 'ตรวจตับ', 'Liver tests'),
  UA,
  RENAL,
  c('uric', 'กรดยูริก', 'Uric acid'),
  c('stool_exam', 'ตรวจอุจจาระ', 'Stool exam'),
];

const FROM_40: PackageContent[] = [
  OCCULT,
  c('ekg', 'คลื่นไฟฟ้าหัวใจ', 'Heart tracing (EKG)'),
  c('us_upper_abd', 'อัลตราซาวด์ช่องท้องส่วนบน', 'Upper abdomen ultrasound'),
];

const FROM_50: PackageContent[] = [
  c('calcium', 'แคลเซียม', 'Calcium'),
  c('phosphorus', 'ฟอสฟอรัส', 'Phosphorus'),
  c('vit_d', 'วิตามินดี', 'Vitamin D'),
];

// ---- factory modules (sheet C) ----
const AUDIO = c('audiometry', 'ตรวจการได้ยิน', 'Hearing test', 'occ_audiometry');
const SPIRO = c('spirometry', 'ตรวจสมรรถภาพปอด', 'Lung function test', 'occ_spirometry');
const OCC_VA = c('occ_vision', 'ตรวจสายตาอาชีวอนามัยและตาบอดสี', 'Occupational eyesight and colour vision', 'occ_vision');
const TOLUENE = c('toluene', 'ตรวจปัสสาวะหาสารโทลูอีน', 'Urine toluene test', 'occ_toluene');
const LEAD = c('lead', 'ตะกั่วในเลือด', 'Blood lead', 'occ_lead');
const STOOL_CULTURE = c('stool_culture', 'เพาะเชื้อในอุจจาระ', 'Stool culture', 'occ_stool_culture');

const OCC_BASE: PackageContent[] = [PE, VS, FBS, CHOL, HDL];

export type PackageGroup = 'age' | 'women' | 'ncd' | 'cert' | 'occupation' | 'vaccine';

export interface PackageImage {
  src: string;
  caption: Bi;
}

/** Hospital price list of tests that can be added to any programme ("รายการตรวจเพิ่มเติมนอกเหนือจากโปรแกรม"). */
const EXTRA_TESTS_IMAGE: PackageImage = {
  src: '/packages/kmch-extra-tests.jpg',
  caption: { th: 'รายการตรวจเพิ่มเติมนอกเหนือจากโปรแกรม', en: 'Extra tests you can add to the programme' },
};

const brochure = (src: string): PackageImage => ({
  src,
  caption: { th: 'แผ่นพับโปรแกรมตรวจสุขภาพ', en: 'Programme leaflet' },
});

export interface CarePackage {
  /** Package code in the workbook; also the service-sheet row id when KMCH sells it. */
  serviceId: string;
  group: PackageGroup;
  nameTh: string;
  nameEn: string;
  /** Workbook ราคาเสนอ (draft) - used only when the service sheet has no price. */
  draftPrice?: number;
  /** How often (sheet column "ความถี่"). */
  frequency: Bi;
  includes: PackageContent[];
  /** Hospital programmes only: what the programme is for (package detail view). */
  description?: Bi;
  /** Hospital programmes only: the test list as the hospital's own leaflet words it. */
  detailItems?: Bi[];
  /** Hospital leaflet images in /public/packages (package detail view): the programme brochure first, then extras. */
  images?: PackageImage[];
  /** Age range the hospital designed the programme for (people outside it may still book it). */
  ageBand?: { min: number | null; max: number | null };
}

const b = (th: string, en: string): Bi => ({ th, en });

/** Test list on the hospital's leaflets (Dec 2026). */
const US_NOTE = b(
  'ตรวจอัลตราซาวด์ช่องท้องส่วนบน (นัดวันตรวจกับแผนกรังสีวิทยา)',
  'Upper abdomen ultrasound (appointment with the radiology department)',
);
/** Request form 27/5/2569, items 1-10 shared by the 20-39, 40-49 and 50+ programmes (in the form's order). */
const FORM_CORE: Bi[] = [
  b('ตรวจร่างกายโดยแพทย์', 'Physical examination'),
  b('ตรวจวัดสายตา (VA)', 'Eyesight test (VA, Snellen chart)'),
  b('เอกซเรย์ทรวงอกด้วยระบบดิจิตอล', 'Digital chest X-ray'),
  b('ตรวจความสมบูรณ์ของเม็ดเลือด (CBC)', 'Complete blood count (CBC)'),
  b('ตรวจระดับน้ำตาลในเลือด (FBS)', 'Blood sugar (FBS)'),
  b('ตรวจระดับไขมันในเลือดรวม (TC, HDL, LDL, TG)', 'Blood fats - lipid profile (TC, HDL, LDL, TG)'),
  b('ตรวจการทำงานของตับ (AST, ALT, ALP)', 'Liver function (AST, ALT, ALP)'),
  b('ตรวจปัสสาวะ', 'Urinalysis'),
  b('ตรวจการทำงานของไต (BUN, Cr/eGFR)', 'Kidney function (BUN, Cr/eGFR)'),
  b('ตรวจระดับกรดยูริกในเลือด', 'Uric acid'),
];
const STOOL = b('ตรวจอุจจาระ', 'Stool exam');
const FORM_40: Bi[] = [
  b('ตรวจหาเม็ดเลือดแดงในอุจจาระ (เลือดแฝง)', 'Stool occult blood'),
  b('ตรวจคลื่นไฟฟ้าหัวใจ (EKG)', 'Heart tracing (EKG)'),
  US_NOTE,
];
const FORM_50: Bi[] = [
  b('ตรวจระดับแคลเซียมในเลือด', 'Calcium'),
  b('ตรวจระดับฟอสฟอรัสในเลือด', 'Phosphorus'),
  b('ตรวจระดับวิตามินดีในเลือด', 'Vitamin D'),
];
/** Leaflet "อายุน้อยกว่า 30 ปี ราคา 800 บาท" (11 items). */
const LEAFLET_U30: Bi[] = [
  b('ตรวจร่างกายโดยแพทย์', 'Physical examination'),
  b('ตรวจวัดสายตา (VA)', 'Eyesight test (VA, Snellen chart)'),
  b('เอกซเรย์ทรวงอกด้วยระบบดิจิตอล', 'Digital chest X-ray'),
  b('ตรวจความสมบูรณ์ของเม็ดเลือด (CBC)', 'Complete blood count (CBC)'),
  b('ตรวจระดับน้ำตาลในเลือด (FBS)', 'Blood sugar (FBS)'),
  b('ตรวจการทำงานของตับเบื้องต้น (ALT)', 'Basic liver test (ALT)'),
  b('ตรวจการทำงานของไต (BUN, Cr/eGFR)', 'Kidney function (BUN, Cr/eGFR)'),
  b('ตรวจปัสสาวะ', 'Urinalysis'),
  b('ตรวจระดับกรดยูริกในเลือด', 'Uric acid'),
  b('ตรวจระดับไขมันคอเลสเตอรอลในเลือด', 'Blood cholesterol'),
  STOOL,
];

/**
 * Packages a person can book now: the hospital's own health-check programmes
 * (they have a price in the KMCH service sheet). Packages the team drafted are
 * shown as "not open yet" and cannot be booked. Sub-services in the plan are
 * recommendation cards only (no booking) for now.
 */
export const BOOKABLE_PACKAGE_IDS: readonly string[] = ['PKG-U30', 'PKG-2039', 'PKG-4049', 'PKG-50UP', 'CERT-5'];

const YEARLY: Bi = { th: 'ปีละ 1 ครั้ง', en: 'Once a year' };

export const CARE_PACKAGES: CarePackage[] = [
  {
    serviceId: 'PKG-U30',
    group: 'age',
    nameTh: 'โปรแกรมตรวจสุขภาพ อายุน้อยกว่า 30 ปี',
    nameEn: 'Health check programme, under 30',
    frequency: YEARLY,
    includes: [PE, VA, CXR, CBC, FBS, c('alt', 'ตรวจตับเบื้องต้น', 'Basic liver test'), RENAL, UA, c('uric', 'กรดยูริก', 'Uric acid'), CHOL, c('stool_exam', 'ตรวจอุจจาระ', 'Stool exam')],
    description: b(
      'ตรวจสุขภาพประจำปีพื้นฐานสำหรับวัยเรียนและวัยเริ่มทำงาน ดูเม็ดเลือด น้ำตาล ไขมัน ตับ ไต ปัสสาวะ อุจจาระ และเอกซเรย์ปอด',
      'A basic yearly check for students and young adults: blood count, sugar, cholesterol, liver, kidneys, urine, stool and a chest X-ray',
    ),
    detailItems: LEAFLET_U30,
    images: [brochure('/packages/kmch-checkup-under-30.jpg'), EXTRA_TESTS_IMAGE],
    ageBand: { min: null, max: 29 },
  },
  {
    serviceId: 'PKG-STU',
    group: 'age',
    nameTh: 'ตรวจสุขภาพนักศึกษา / วัยเริ่มทำงาน (อายุ 17–25 ปี)',
    nameEn: 'Student / early-career health check (age 17–25)',
    draftPrice: 330,
    frequency: { th: 'ปีละ 1 ครั้ง / ตรวจแรกเข้า', en: 'Once a year / on entry' },
    includes: [PE, VS, CBC, CHOL, c('hbsag', 'ไวรัสตับอักเสบบี (HBsAg)', 'Hepatitis B test (HBsAg)')],
  },
  {
    serviceId: 'PKG-2039',
    group: 'age',
    // Name and age range as on the hospital leaflet (30–39); code PKG-2039 kept as shared with the booking system.
    nameTh: 'โปรแกรมตรวจสุขภาพ อายุ 30–39 ปี',
    nameEn: 'Health check programme, age 30–39',
    frequency: YEARLY,
    includes: BASE,
    description: b(
      'ตรวจสุขภาพประจำปีพื้นฐาน ดูการทำงานของเลือด ตับ ไต ไขมัน น้ำตาล ปัสสาวะ อุจจาระ และเอกซเรย์ปอด',
      'A basic yearly check of blood, liver, kidneys, blood fats, sugar, urine, stool and a chest X-ray',
    ),
    detailItems: [...FORM_CORE, STOOL],
    images: [brochure('/packages/kmch-checkup-30-39.jpg'), EXTRA_TESTS_IMAGE],
    ageBand: { min: 30, max: 39 },
  },
  {
    serviceId: 'PKG-4049',
    group: 'age',
    nameTh: 'โปรแกรมตรวจสุขภาพ อายุ 40–49 ปี',
    nameEn: 'Health check programme, age 40–49',
    frequency: YEARLY,
    includes: [...BASE, ...FROM_40],
    description: b(
      'ตรวจสุขภาพประจำปีครบชุดพื้นฐาน เพิ่มการตรวจหัวใจ อัลตราซาวด์ช่องท้องส่วนบน และเลือดแฝงในอุจจาระ ตามความเสี่ยงที่เพิ่มขึ้นตามอายุ',
      'The basic yearly check plus heart tracing, upper abdomen ultrasound and stool occult blood, for risks that rise with age',
    ),
    detailItems: [...FORM_CORE, STOOL, ...FORM_40],
    images: [brochure('/packages/kmch-checkup-40-49.jpg'), EXTRA_TESTS_IMAGE],
    ageBand: { min: 40, max: 49 },
  },
  {
    serviceId: 'PKG-50UP',
    group: 'age',
    nameTh: 'โปรแกรมตรวจสุขภาพ อายุ 50 ปีขึ้นไป',
    nameEn: 'Health check programme, age 50 and over',
    frequency: YEARLY,
    includes: [...BASE, ...FROM_40, ...FROM_50],
    description: b(
      'ตรวจสุขภาพประจำปีเหมือนช่วงอายุ 40–49 ปี เพิ่มแคลเซียม ฟอสฟอรัส และวิตามินดีในเลือด',
      'The age 40–49 check plus calcium, phosphorus and vitamin D',
    ),
    detailItems: [...FORM_CORE, ...FORM_50, STOOL, ...FORM_40],
    ageBand: { min: 50, max: null },
  },
  {
    serviceId: 'PKG-60UP',
    group: 'age',
    nameTh: 'ตรวจสุขภาพผู้สูงอายุ (60 ปีขึ้นไป) + ประเมินภาวะพึ่งพิง',
    nameEn: 'Older-adult health check (60+) with independence assessment',
    draftPrice: 500,
    frequency: YEARLY,
    includes: [
      PE,
      VS,
      c('elder_assess', 'ประเมินกิจวัตรประจำวัน ความเสี่ยงหกล้ม ความจำ และอารมณ์', 'Daily activities, fall risk, memory and mood check', 'ad8_assess'),
      VA,
      CBC,
      FBS,
      CHOL,
      HDL,
      RENAL,
      UA,
      OCCULT,
    ],
  },
  {
    serviceId: 'PKG-WOMEN',
    group: 'women',
    nameTh: 'คัดกรองมะเร็งสตรี (เสริมจากโปรแกรมตามวัย)',
    nameEn: "Women's cancer screening (add-on to an age programme)",
    draftPrice: 480,
    frequency: { th: 'ปากมดลูกทุก 5 ปี · ตรวจเต้านมโดยบุคลากร 30–39 ปีทุก 3 ปี, 40–60 ปีทุกปี', en: 'Cervix every 5 years · clinical breast exam every 3 years at 30–39, yearly at 40–60' },
    includes: [c('thinprep', 'ตรวจคัดกรองมะเร็งปากมดลูก (ThinPrep)', 'Cervical cancer screening (ThinPrep)', 'cervical_screen')],
  },
  {
    serviceId: 'PKG-NCD',
    group: 'ncd',
    nameTh: 'คัดกรองเบาหวาน–ความดัน–ไขมัน',
    nameEn: 'Diabetes, blood pressure and cholesterol screening',
    draftPrice: 190,
    frequency: YEARLY,
    includes: [VS, FBS, CHOL, HDL],
  },
  {
    serviceId: 'CERT-DL',
    group: 'cert',
    nameTh: 'ใบรับรองแพทย์สำหรับใบอนุญาตขับรถ (ขอใหม่/ต่ออายุ)',
    nameEn: 'Medical certificate for a driving licence (new / renewal)',
    // Medical Council form 2/2564 has no eyesight test: VA moved out (Y->N), draft 250 -> 200 (workbook v0.3).
    draftPrice: 200,
    frequency: { th: 'เมื่อขอ/ต่ออายุ (ใบรับรองใช้ได้ 1 เดือน)', en: 'When applying / renewing (certificate valid 1 month)' },
    includes: [PE, VS, { ...CERT, covers: 'cert_driver' }],
  },
  {
    // Hospital service (leaflets Dec 2569): 200 baht including the medical service fee. Bookable.
    serviceId: 'CERT-5',
    group: 'cert',
    nameTh: 'บริการตรวจสุขภาพออกใบรับรองแพทย์ 5 โรค',
    nameEn: 'Health check with a 5-disease medical certificate',
    frequency: { th: 'เมื่อต้องใช้เอกสาร', en: 'When you need the document' },
    includes: [PE, VS, { ...CERT, covers: 'cert_study' }],
    description: b(
      'ตรวจร่างกายและออกใบรับรองแพทย์ 5 โรค สำหรับสมัครเรียน สมัครสอบ สมัครงาน และทำใบขับขี่ หากมีรายการตรวจเฉพาะหรือแบบฟอร์มจากหน่วยงาน สามารถนำมาให้แพทย์ตรวจและเซ็นรับรองได้ · เปิดบริการวันจันทร์–ศุกร์ 08.00–19.00 น. และวันเสาร์–อาทิตย์ 08.00–12.00 น.',
      'A doctor examines you and issues a 5-disease medical certificate for study, exam, job or driving-licence applications. You may bring a form or test list from the organisation for the doctor to check and sign. Open Mon–Fri 08.00–19.00 and Sat–Sun 08.00–12.00.',
    ),
    detailItems: [
      b('ตรวจร่างกายโดยแพทย์', 'Physical examination by a doctor'),
      b('รับรองว่าไม่เป็นวัณโรคในระยะแพร่เชื้อ', 'Certifies no infectious-stage tuberculosis'),
      b('รับรองว่าไม่เป็นโรคพิษสุราเรื้อรัง', 'Certifies no chronic alcoholism'),
      b('รับรองว่าไม่เป็นโรคติดยาเสพติดให้โทษ', 'Certifies no drug addiction'),
      b('รับรองว่าไม่เป็นโรคติดต่อร้ายแรง', 'Certifies no serious communicable disease'),
      b('รับรองว่าไม่เป็นโรคเท้าช้างในระยะปรากฏอาการเป็นที่น่ารังเกียจแก่สังคม', 'Certifies no elephantiasis at a visible stage'),
      b('ออกใบรับรองแพทย์ (รวมค่าบริการทางการแพทย์แล้ว)', 'Medical certificate (medical service fee included)'),
    ],
    images: [
      { src: '/packages/kmch-cert-5-diseases.jpg', caption: { th: 'แผ่นพับบริการออกใบรับรองแพทย์ 5 โรค', en: '5-disease certificate leaflet' } },
      { src: '/packages/kmch-cert-5-diseases-2.jpg', caption: { th: 'วันและเวลาให้บริการ', en: 'Opening days and hours' } },
    ],
  },
  {
    serviceId: 'PRE-EMP',
    group: 'cert',
    nameTh: 'ตรวจสุขภาพก่อนเข้าทำงาน (พนักงานใหม่)',
    nameEn: 'Pre-employment health check (new employee)',
    draftPrice: 200,
    frequency: { th: 'ครั้งเดียวตอนรับเข้า', en: 'Once, when you start the job' },
    includes: [PE, VS, { ...CERT, covers: 'cert_job' }],
  },
  {
    serviceId: 'OCC-BASE',
    group: 'occupation',
    nameTh: 'ตรวจสุขภาพประจำปีพนักงานโรงงาน (ส่วนพื้นฐาน)',
    nameEn: 'Annual factory-worker health check (basic part)',
    draftPrice: 230,
    frequency: YEARLY,
    includes: OCC_BASE,
  },
  {
    serviceId: 'VAC-ORG-FLU',
    group: 'vaccine',
    nameTh: 'วัคซีนไข้หวัดใหญ่สำหรับองค์กร',
    nameEn: 'Influenza vaccine for organisations',
    draftPrice: 400,
    frequency: { th: 'ปีละ 1 ครั้ง (ก่อนฤดูฝน)', en: 'Once a year (before the rainy season)' },
    includes: [FLU],
  },
  {
    serviceId: 'VAC-ORG-HEP',
    group: 'vaccine',
    nameTh: 'ชุดวัคซีนตับอักเสบสำหรับผู้สัมผัสอาหาร/ของเสีย',
    nameEn: 'Hepatitis vaccine set for food / waste handlers',
    draftPrice: 4520,
    frequency: { th: 'ครั้งเดียว (ครบชุด)', en: 'Once (full course)' },
    includes: [
      c('anti_hav', 'ตรวจภูมิตับอักเสบเอ', 'Hepatitis A immunity test'),
      c('anti_hbs', 'ตรวจภูมิตับอักเสบบี', 'Hepatitis B immunity test'),
      c('hav_vac', 'วัคซีนตับอักเสบเอ 2 เข็ม', 'Hepatitis A vaccine, 2 doses', 'occ_hav_vaccine'),
      c('hbv_vac', 'วัคซีนตับอักเสบบี 3 เข็ม', 'Hepatitis B vaccine, 3 doses', 'hepb_vaccine'),
    ],
  },
  {
    serviceId: 'VAC-ELDER',
    group: 'vaccine',
    nameTh: 'ชุดวัคซีนผู้สูงอายุ',
    nameEn: 'Vaccine set for older adults',
    draftPrice: 11200,
    frequency: { th: 'ตามตารางวัคซีน', en: 'Per vaccine schedule' },
    includes: [
      FLU,
      c('pcv15', 'วัคซีนปอดอักเสบ PCV15', 'Pneumococcal vaccine PCV15', 'pneumo_vaccine'),
      c('shingrix', 'วัคซีนงูสวัด 2 เข็ม', 'Shingles vaccine, 2 doses', 'shingles_vaccine'),
    ],
  },
  {
    serviceId: 'VAC-INJ',
    group: 'vaccine',
    nameTh: 'วัคซีนบาดทะยัก-คอตีบ สำหรับงานเสี่ยงบาดแผล',
    nameEn: 'Tetanus-diphtheria vaccine for work with injury risk',
    draftPrice: 720,
    frequency: { th: 'กระตุ้นทุก 10 ปี', en: 'Booster every 10 years' },
    includes: [c('boostrix', 'วัคซีนคอตีบ-บาดทะยัก-ไอกรน', 'Tetanus-diphtheria-pertussis vaccine', 'td_vaccine')],
  },
];

/** OCC-C1..C13: factory module added on top of OCC-BASE (sheet C, price = base + module). */
export interface OccModule {
  serviceId: string;
  nameTh: string;
  nameEn: string;
  draftPrice: number;
  includes: PackageContent[];
}

export const OCC_MODULES: Record<OccIndustry, OccModule> = {
  plastic_rubber: { serviceId: 'OCC-C1', nameTh: 'พลาสติกและยาง', nameEn: 'plastics and rubber', draftPrice: 490, includes: [AUDIO, SPIRO, TOLUENE] },
  metal: { serviceId: 'OCC-C2', nameTh: 'โลหะ งานกลึง เชื่อม ชุบ หล่อ', nameEn: 'metal, machining, welding, plating, casting', draftPrice: 380, includes: [AUDIO, SPIRO, OCC_VA] },
  automotive: { serviceId: 'OCC-C3', nameTh: 'ยานยนต์และชิ้นส่วน', nameEn: 'automotive and parts', draftPrice: 490, includes: [AUDIO, SPIRO, TOLUENE] },
  electronics: { serviceId: 'OCC-C4', nameTh: 'อิเล็กทรอนิกส์และเครื่องใช้ไฟฟ้า', nameEn: 'electronics and appliances', draftPrice: 280, includes: [OCC_VA] },
  textile_leather: { serviceId: 'OCC-C5', nameTh: 'สิ่งทอ ตัดเย็บ หนัง และรองเท้า', nameEn: 'textiles, garments, leather and shoes', draftPrice: 330, includes: [SPIRO, AUDIO] },
  can_food_beverage: { serviceId: 'OCC-C6', nameTh: 'อาหาร เครื่องดื่ม และห้องเย็น', nameEn: 'food, drinks and cold storage', draftPrice: 470, includes: [STOOL_CULTURE] },
  chemical_paint_print: { serviceId: 'OCC-C7', nameTh: 'เคมี สี ยา เครื่องสำอาง กระดาษ และการพิมพ์', nameEn: 'chemicals, paint, pharma, cosmetics, paper and printing', draftPrice: 440, includes: [TOLUENE, SPIRO] },
  mineral_glass_cement: { serviceId: 'OCC-C8', nameTh: 'แร่อโลหะ แก้ว ซีเมนต์ เซรามิก', nameEn: 'minerals, glass, cement, ceramics', draftPrice: 330, includes: [SPIRO, AUDIO] },
  wood_furniture: { serviceId: 'OCC-C9', nameTh: 'ไม้และเฟอร์นิเจอร์', nameEn: 'wood and furniture', draftPrice: 330, includes: [SPIRO, AUDIO] },
  auto_repair_laundry: { serviceId: 'OCC-C10', nameTh: 'ซ่อมและพ่นสียานยนต์ / ซักรีด', nameEn: 'vehicle repair and spray painting / laundry', draftPrice: 440, includes: [TOLUENE, SPIRO] },
  recycling_waste: { serviceId: 'OCC-C11', nameTh: 'คัดแยก รีไซเคิล และกำจัดของเสีย', nameEn: 'sorting, recycling and waste disposal', draftPrice: 810, includes: [LEAD, SPIRO] },
  jewelry: { serviceId: 'OCC-C12', nameTh: 'เครื่องประดับและอัญมณี', nameEn: 'jewellery and gems', draftPrice: 330, includes: [OCC_VA, SPIRO] },
  other_industry: { serviceId: 'OCC-C13', nameTh: 'อื่น ๆ (ป้าย นาฬิกา ของเล่น ออปติก ฯลฯ)', nameEn: 'other (signs, watches, toys, optics, etc.)', draftPrice: 280, includes: [OCC_VA] },
};

export function getCarePackage(serviceId: string): CarePackage {
  const pkg = CARE_PACKAGES.find((p) => p.serviceId === serviceId);
  if (!pkg) throw new Error(`Unknown care package ${serviceId}`);
  return pkg;
}

/** OCC-BASE + the industry module, as one package. */
export function occupationPackage(industry: OccIndustry): CarePackage {
  const module = OCC_MODULES[industry];
  const base = getCarePackage('OCC-BASE');
  return {
    serviceId: module.serviceId,
    group: 'occupation',
    nameTh: `ตรวจสุขภาพพนักงานโรงงาน กลุ่ม${module.nameTh}`,
    nameEn: `Factory-worker health check: ${module.nameEn}`,
    draftPrice: module.draftPrice,
    frequency: base.frequency,
    includes: [...base.includes, ...module.includes],
  };
}
