import type { ClinicalDomain } from '../types/screening';

/** SV1-SV12 service catalog, Work Space KMCH-SP695 [R81]. */
export interface ServiceDefinition {
  code: string;
  nameTh: string;
  nameEn: string;
  unitTh: string;
  unitEn: string;
  domain: ClinicalDomain;
  kmchAvailable: boolean;
  /** If KMCH does not offer the full service yet (L5 in the IOC). */
  referralTo?: string;
}

export const SERVICE_CATALOG: Record<string, ServiceDefinition> = {
  SV1: {
    code: 'SV1',
    nameTh: 'ตรวจสุขภาพและคัดกรองตามวัย (รวมคัดกรองมะเร็ง + คำแนะนำปรับพฤติกรรม)',
    nameEn: 'Age-based health check & cancer screening (incl. behavior advice)',
    unitTh: 'ห้องตรวจแพทย์ทั่วไป + Lab, HPV DNA/Pap, FIT, Mammogram, BMD, PSA',
    unitEn: 'General OPD + Lab, HPV DNA/Pap, FIT, Mammogram, BMD, PSA',
    domain: 'preventive',
    kmchAvailable: true,
  },
  SV2: {
    code: 'SV2',
    nameTh: 'ตรวจสุขภาพตามความเสี่ยงจากงาน',
    nameEn: 'Occupational risk-based health examination',
    unitTh: 'แพ็กเกจตามสัญญา + Lab',
    unitEn: 'Contract-based package + Lab',
    domain: 'preventive',
    kmchAvailable: true,
  },
  SV3: {
    code: 'SV3',
    nameTh: 'วัคซีน',
    nameEn: 'Vaccination',
    unitTh: 'ตามแผ่นราคาวัคซีน',
    unitEn: 'As per vaccine price list',
    domain: 'preventive',
    kmchAvailable: true,
  },
  SV4: {
    code: 'SV4',
    nameTh: 'ติดตามโรคเรื้อรังตามนัด',
    nameEn: 'Chronic disease follow-up',
    unitTh: 'คลินิกอายุรศาสตร์',
    unitEn: 'Internal Medicine Clinic',
    domain: 'chronic',
    kmchAvailable: true,
  },
  SV5: {
    code: 'SV5',
    nameTh: 'ส่งต่อแพทย์เฉพาะทางตามอวัยวะ',
    nameEn: 'Specialist referral (organ-specific)',
    unitTh: 'ศูนย์หัวใจ · คลินิกไต · ศูนย์ปอดฯ · ศูนย์สมอง',
    unitEn: 'Heart Center · Renal Clinic · Pulmonary Center · Neuro Center',
    domain: 'chronic',
    kmchAvailable: true,
  },
  SV6: {
    code: 'SV6',
    nameTh: 'ทบทวนยาโดยเภสัชกร',
    nameEn: 'Pharmacist medication review',
    unitTh: 'ห้องยา',
    unitEn: 'Pharmacy',
    domain: 'chronic',
    kmchAvailable: false,
    referralTo: 'ส่งต่อเภสัชกรเครือข่าย / Partner pharmacy service',
  },
  SV7: {
    code: 'SV7',
    nameTh: 'ฟื้นฟู',
    nameEn: 'Rehabilitation',
    unitTh: 'เวชศาสตร์ฟื้นฟู + กายภาพ',
    unitEn: 'Rehabilitation Medicine + Physiotherapy',
    domain: 'adl',
    kmchAvailable: true,
  },
  SV8: {
    code: 'SV8',
    nameTh: 'สุขภาพจิต',
    nameEn: 'Mental health services',
    unitTh: 'ศูนย์ให้คำปรึกษา / คลินิกจิตเวช',
    unitEn: 'Counseling Center / Psychiatric Clinic',
    domain: 'mental',
    kmchAvailable: true,
  },
  SV9: {
    code: 'SV9',
    nameTh: 'คลินิกความจำ',
    nameEn: 'Memory Clinic',
    unitTh: 'คลินิกความจำ',
    unitEn: 'Memory Clinic',
    domain: 'adl',
    kmchAvailable: true,
  },
  SV10: {
    code: 'SV10',
    nameTh: 'ดูแลต่อเนื่องและประสานการดูแล',
    nameEn: 'Continuing care & care coordination',
    unitTh: 'พยาบาล/ผู้จัดการรายกรณี หรือส่งต่อ ศบส./รพ.สต./Home Ward',
    unitEn: 'Nurse / case manager, or referred to community health center / home ward',
    domain: 'care_coordination',
    kmchAvailable: false,
    referralTo: 'ศูนย์บริการสาธารณสุข / รพ.สต. / BMA Home Ward',
  },
  SV11: {
    code: 'SV11',
    nameTh: 'สอนทักษะการดูแล',
    nameEn: 'Caregiving skills training',
    unitTh: 'พยาบาล',
    unitEn: 'Nursing',
    domain: 'adl',
    kmchAvailable: true,
  },
  SV12: {
    code: 'SV12',
    nameTh: 'ดูแลสุขภาพเด็ก',
    nameEn: 'Pediatric care',
    unitTh: 'คลินิกกุมารเวชกรรมและภูมิแพ้',
    unitEn: 'Pediatrics & Allergy Clinic',
    domain: 'pediatric',
    kmchAvailable: true,
  },
};

export const TIME_WINDOW_LABELS: Record<string, { th: string; en: string }> = {
  U4: { th: 'โดยเร็วที่สุด', en: 'As soon as possible' },
  U3: { th: 'ภายใน 2 สัปดาห์', en: 'Within 2 weeks' },
  U2: { th: 'ภายใน 1 เดือน', en: 'Within 1 month' },
  U1: { th: 'ภายใน 3-6 เดือน', en: 'Within 3-6 months' },
  U0: { th: 'ตามรอบ', en: 'Routine schedule' },
};
