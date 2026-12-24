import type { TargetedModule } from '../types/screening';

/**
 * Stand-alone module tests offered on the start page and through promotion links
 * (`/module/<id>`, e.g. a LINE rich-menu button). Order = display order.
 */
export interface ModuleInfo {
  id: TargetedModule;
  title: { th: string; en: string };
  desc: { th: string; en: string };
  minutes: number;
  /** Who the campaign targets - used for promotion copy only. */
  audience: { th: string; en: string };
}

export const MODULES: ModuleInfo[] = [
  {
    id: 'metabolic',
    title: { th: 'เบาหวาน ความดัน และน้ำหนัก', en: 'Diabetes, blood pressure & weight' },
    desc: { th: 'ประวัติโรค น้ำหนัก ส่วนสูง — บอกว่าควรตรวจอะไรต่อ', en: 'History, weight and height - which checks you need next' },
    minutes: 3,
    audience: { th: 'ผู้ใหญ่ทุกวัย โดยเฉพาะอายุ 35 ปีขึ้นไป', en: 'Adults, especially 35+' },
  },
  {
    id: 'mental',
    title: { th: 'อารมณ์และความเครียด', en: 'Mood & stress' },
    desc: { th: 'แบบประเมินความเครียด 5 ข้อ (ST-5)', en: '5-item stress check (ST-5)' },
    minutes: 3,
    audience: { th: 'ทุกคนอายุ 15 ปีขึ้นไป', en: 'Everyone 15+' },
  },
  {
    id: 'memory',
    title: { th: 'ความจำ', en: 'Memory' },
    desc: {
      th: 'สำหรับผู้ดูแลผู้สูงอายุ (ตอบแทนผู้สูงอายุ) หรือผู้ที่อายุ 60 ปีขึ้นไป (AD8)',
      en: 'For carers of an older person, or people aged 60+ (AD8)',
    },
    minutes: 3,
    audience: { th: 'ลูกหลาน/ผู้ดูแลผู้สูงอายุ และผู้สูงอายุ', en: 'Carers of older people, and older people' },
  },
  {
    id: 'lifestyle',
    title: { th: 'บุหรี่และเครื่องดื่มแอลกอฮอล์', en: 'Smoking & alcohol' },
    desc: { th: 'การสูบบุหรี่ และการดื่ม (AUDIT)', en: 'Smoking, and drinking (AUDIT)' },
    minutes: 2,
    audience: { th: 'ผู้ใหญ่ทุกวัย', en: 'Adults' },
  },
  {
    id: 'adl',
    title: { th: 'กิจวัตรประจำวันและการดูแลตนเอง', en: 'Daily living & self-care' },
    desc: { th: 'ความสามารถในการทำกิจวัตรประจำวัน (Barthel ADL) และคนช่วยดูแล', en: 'Daily activities (Barthel ADL) and support' },
    minutes: 4,
    audience: { th: 'ผู้สูงอายุ ผู้พิการ และผู้ดูแล', en: 'Older people, people with disability, carers' },
  },
  {
    id: 'vaccines',
    title: { th: 'วัคซีนและการตรวจคัดกรองตามวัย', en: 'Vaccines & age-based checks' },
    desc: { th: 'วัคซีนและการตรวจที่ถึงกำหนดตามอายุและโรค', en: 'Vaccines and checks due for your age and conditions' },
    minutes: 3,
    audience: { th: 'ทุกวัย', en: 'All ages' },
  },
  {
    id: 'occupational',
    title: { th: 'ความเสี่ยงจากงาน', en: 'Work-related risks' },
    desc: { th: 'สารเคมี เสียง ฝุ่น และปัจจัยเสี่ยงอื่นจากงาน', en: 'Chemicals, noise, dust and other work hazards' },
    minutes: 4,
    audience: { th: 'วัยทำงาน พนักงานโรงงาน', en: 'Working adults, factory workers' },
  },
];

export function isTargetedModule(value: string | undefined | null): value is TargetedModule {
  return MODULES.some((m) => m.id === value);
}
