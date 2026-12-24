// Occupational and certificate sub-services. Exam lists follow the hospital's
// draft package sheets (Excel "C-พนักงานโรงงาน", "B-ใบรับรองแพทย์"); those
// sheets are drafts that an occupational physician has not yet reviewed, and
// most hazard-specific tests are "not yet at KMCH" (IOC L14), so they show as
// being confirmed. Tests KMCH already sells (LAB / XR / VAC rows) show a price.

import type { OccChemical, OccIndustry, OccPhysical, ScreeningFormData } from '../types/screening';
import type { PlanItemDef } from './planItems';

const b = (th: string, en: string) => ({ th, en });

function occ(key: string, th: string, en: string, extra: Partial<PlanItemDef> = {}): PlanItemDef {
  return { key, sv: 'SV2', card: 'occ', name: b(th, en), availability: 'unconfirmed', ...extra };
}

export const OCCUPATION_ITEMS: PlanItemDef[] = [
  occ('occ_base', 'ตรวจสุขภาพประจำปีสำหรับพนักงาน (ตรวจร่างกาย เจาะเลือด เอกซเรย์ปอด)', 'Annual employee health check (exam, blood tests, chest X-ray)'),
  occ('occ_exam', 'ตรวจสุขภาพตามความเสี่ยงจากงาน', 'Work-related health check'),
  occ('occ_audiometry', 'ตรวจการได้ยิน (เพราะทำงานในที่เสียงดัง)', 'Hearing test (because of noisy work)'),
  occ('occ_spirometry', 'ตรวจสมรรถภาพปอด (เพราะสัมผัสฝุ่น ควัน หรือไอสารเคมี)', 'Lung function test (because of dust, fumes or chemical vapour)'),
  occ('occ_vision', 'ตรวจสายตาและตาบอดสี (งานละเอียด/แสงจ้า)', 'Eyesight and colour-vision test (fine work / bright light)'),
  occ('occ_toluene', 'ตรวจปัสสาวะหาสารโทลูอีน (จากตัวทำละลาย กาว สี หมึก)', 'Urine test for toluene (from solvents, glue, paint, ink)'),
  occ('occ_xylene', 'ตรวจปัสสาวะหาสารไซลีน (จากสีพ่น ทินเนอร์)', 'Urine test for xylene (from spray paint, thinner)'),
  occ('occ_lead', 'ตรวจตะกั่วในเลือด', 'Blood lead test'),
  occ('occ_cadmium_mercury', 'ตรวจแคดเมียมและปรอทในเลือด/ปัสสาวะ', 'Cadmium and mercury test (blood / urine)'),
  occ('occ_manganese', 'ตรวจแมงกานีส (ควันเชื่อมเหล็ก)', 'Manganese test (steel welding fumes)'),
  occ('occ_cholinesterase', 'ตรวจเลือดดูผลของสารฆ่าแมลงต่อร่างกาย (เอนไซม์โคลีนเอสเตอเรส)', 'Blood test for the effect of insecticides (cholinesterase enzyme)'),
  occ('occ_stool_culture', 'ตรวจเพาะเชื้อในอุจจาระ (ผู้สัมผัสอาหาร)', 'Stool culture (food handlers)'),
  occ('occ_liver', 'ตรวจการทำงานของตับ (SGOT/SGPT) เพราะสัมผัสสารเคมี', 'Liver tests (SGOT/SGPT) because of chemical exposure', {
    availability: 'available',
    serviceIds: ['LAB-07', 'LAB-08'],
    where: b('ห้องปฏิบัติการ KMCH', 'KMCH laboratory'),
  }),
  occ('occ_kidney', 'ตรวจการทำงานของไต', 'Kidney function test', { availability: 'package_only', serviceIds: ['INC-05'] }),
  occ('occ_cbc', 'ตรวจเม็ดเลือด (CBC)', 'Blood count (CBC)', { availability: 'package_only', serviceIds: ['INC-03'] }),
  occ('occ_cxr', 'เอกซเรย์ทรวงอก (เพราะสัมผัสฝุ่น)', 'Chest X-ray (because of dust exposure)', {
    availability: 'available',
    serviceIds: ['XR-03'],
  }),
  occ('occ_hav_vaccine', 'วัคซีนตับอักเสบเอ (ผู้สัมผัสอาหาร)', 'Hepatitis A vaccine (food handlers)', {
    availability: 'available',
    serviceIds: ['VAC-08'],
  }),
  occ('occ_hepb_vaccine', 'วัคซีนตับอักเสบบี (สัมผัสเลือด/ของเสียติดเชื้อ)', 'Hepatitis B vaccine (blood / infectious waste)', {
    availability: 'available',
    serviceIds: ['VAC-09'],
  }),
];

/** Certificates / pre-study or pre-work checks (sheet B). */
function cert(key: string, th: string, en: string, extra: Partial<PlanItemDef> = {}): PlanItemDef {
  return { key, sv: 'SV1', card: 'cert', name: b(th, en), availability: 'unconfirmed', ...extra };
}

export const CERT_ITEMS: PlanItemDef[] = [
  // Medical Council forms: general 4/2561, driving licence 2/2564 (both valid 1 month from the exam).
  cert('cert_driver', 'ตรวจร่างกายและขอใบรับรองแพทย์สำหรับใบขับขี่', 'Physical exam and medical certificate for a driving licence', {
    tip: {
      th: 'ใบรับรองใช้ได้ 1 เดือน ควรตรวจก่อนไปขนส่งไม่นาน · ถ้าเคยเป็นโรคลมชัก นำประวัติการรักษาที่แสดงว่าไม่ชักมาเกิน 1 ปีมาด้วย',
      en: 'Valid for 1 month, so get it shortly before your licence visit · if you have had epilepsy, bring records showing no seizures for over a year',
    },
  }),
  cert('cert_study', 'ใบรับรองแพทย์เพื่อสมัครเรียนต่อหรือฝึกงาน (ตรวจร่างกายและใบรับรอง 5 โรค)', 'Medical certificate for study or an internship (exam and 5-disease certificate)', {
    tip: { th: 'ใบรับรองใช้ได้ 1 เดือนนับแต่วันตรวจ', en: 'The certificate is valid for 1 month from the exam' },
  }),
  cert('cert_job', 'ตรวจสุขภาพก่อนเข้าทำงานและใบรับรองแพทย์', 'Pre-employment health check and medical certificate'),
  cert('cert_cxr', 'เอกซเรย์ทรวงอก (ถ้าสถานที่รับเอกสารกำหนด)', 'Chest X-ray (if the receiving organisation requires it)', {
    availability: 'available',
    serviceIds: ['XR-03'],
  }),
];

const CHEMICAL_EXAMS: Record<OccChemical, string[]> = {
  herbicide: ['occ_liver', 'occ_kidney'],
  insecticide: ['occ_cholinesterase', 'occ_liver'],
  fungicide_other_pesticide: ['occ_cholinesterase', 'occ_liver'],
  solvent_paint: ['occ_toluene', 'occ_liver', 'occ_cbc'],
  acid_alkali: ['occ_spirometry'],
  heavy_metal: ['occ_lead', 'occ_cadmium_mercury', 'occ_kidney'],
  dust_silica: ['occ_spirometry', 'occ_cxr'],
  welding_fume: ['occ_spirometry', 'occ_manganese'],
  formaldehyde: ['occ_spirometry'],
  other_chemical: ['occ_liver', 'occ_kidney'],
};

const INDUSTRY_EXAMS: Record<OccIndustry, string[]> = {
  plastic_rubber: ['occ_audiometry', 'occ_spirometry', 'occ_toluene'],
  metal: ['occ_audiometry', 'occ_spirometry', 'occ_vision'],
  can_food_beverage: ['occ_stool_culture', 'occ_hav_vaccine', 'occ_audiometry'],
  chemical_paint_print: ['occ_toluene', 'occ_spirometry', 'occ_liver'],
  textile_leather: ['occ_spirometry', 'occ_audiometry'],
  automotive: ['occ_audiometry', 'occ_spirometry', 'occ_vision'],
  electronics: ['occ_vision', 'occ_lead'],
  mineral_glass_cement: ['occ_spirometry', 'occ_audiometry', 'occ_cxr'],
  wood_furniture: ['occ_spirometry', 'occ_audiometry'],
  auto_repair_laundry: ['occ_toluene', 'occ_xylene', 'occ_spirometry'],
  recycling_waste: ['occ_lead', 'occ_spirometry', 'occ_hepb_vaccine'],
  jewelry: ['occ_vision', 'occ_spirometry'],
  other_industry: [],
};

const PHYSICAL_EXAMS: Partial<Record<OccPhysical, string[]>> = {
  noise: ['occ_audiometry'],
};

/** Occupational tests that match the person's work, industry and substances. */
export function occupationalExamKeys(data: ScreeningFormData): string[] {
  const keys = new Set<string>();
  const hazards = data.occHazards.filter((h) => h !== 'none');

  if (data.occWorkSetting === 'factory' || data.throughContract === 'yes') keys.add('occ_base');
  if (data.occWorkSetting === 'factory') {
    for (const industry of data.occIndustries) INDUSTRY_EXAMS[industry].forEach((k) => keys.add(k));
  }
  if (hazards.includes('chemical')) {
    for (const chemical of data.occChemicals) CHEMICAL_EXAMS[chemical].forEach((k) => keys.add(k));
  }
  if (hazards.includes('physical')) {
    for (const physical of data.occPhysical) PHYSICAL_EXAMS[physical]?.forEach((k) => keys.add(k));
  }
  if (hazards.includes('biological')) keys.add('occ_hepb_vaccine');
  if (hazards.includes('radiation')) keys.add('occ_cbc');

  // Exposed, but nothing more specific than the base check: keep the general work-related check.
  const onlyBase = [...keys].every((k) => k === 'occ_base');
  if (onlyBase) keys.add('occ_exam');
  return [...keys];
}
