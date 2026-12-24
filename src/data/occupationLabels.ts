// Option labels for the occupational-risk and certificate questions.

import type {
  OccChemical,
  OccIndustry,
  OccPhysical,
  OccWorkSetting,
} from '../types/screening';
import type { Bi } from './planItems';

const b = (th: string, en: string): Bi => ({ th, en });

export const WORK_SETTING_LABELS: Record<OccWorkSetting, Bi> = {
  factory: b('โรงงาน / สถานประกอบการผลิต', 'Factory / manufacturing'),
  agriculture: b('เกษตรกรรม (ทำไร่ ทำสวน ทำนา)', 'Agriculture (farming)'),
  construction: b('ก่อสร้าง / ช่าง', 'Construction / trades'),
  healthcare: b('งานในสถานพยาบาล / ห้องปฏิบัติการ', 'Healthcare / laboratory'),
  service: b('งานบริการ / ขนส่ง / อื่น ๆ', 'Service / transport / other'),
  other: b('อื่น ๆ', 'Other'),
};

export const INDUSTRY_LABELS: Record<OccIndustry, Bi> = {
  metal: b('โลหะ (กลึง เชื่อม ชุบ หล่อ)', 'Metal (machining, welding, plating, casting)'),
  can_food_beverage: b('บรรจุกระป๋อง อาหาร เครื่องดื่ม ห้องเย็น', 'Canning, food, beverages, cold storage'),
  plastic_rubber: b('พลาสติกและยาง', 'Plastic and rubber'),
  chemical_paint_print: b('สารเคมี สี ยา เครื่องสำอาง กระดาษ การพิมพ์', 'Chemicals, paint, pharmaceuticals, cosmetics, paper, printing'),
  textile_leather: b('ผ้า สิ่งทอ ตัดเย็บ หนัง รองเท้า', 'Textile, garments, leather, footwear'),
  automotive: b('ยานยนต์และชิ้นส่วน', 'Automotive and parts'),
  electronics: b('อิเล็กทรอนิกส์ เครื่องใช้ไฟฟ้า แบตเตอรี่', 'Electronics, appliances, batteries'),
  mineral_glass_cement: b('แร่ แก้ว ซีเมนต์ เซรามิก', 'Minerals, glass, cement, ceramics'),
  wood_furniture: b('ไม้และเฟอร์นิเจอร์', 'Wood and furniture'),
  auto_repair_laundry: b('ซ่อม/พ่นสียานยนต์ ซักรีด', 'Vehicle repair / spray painting, laundry'),
  recycling_waste: b('คัดแยก รีไซเคิล กำจัดของเสีย', 'Sorting, recycling, waste disposal'),
  jewelry: b('เครื่องประดับและอัญมณี', 'Jewellery and gems'),
  other_industry: b('อื่น ๆ', 'Other'),
};

export const CHEMICAL_LABELS: Record<OccChemical, Bi> = {
  herbicide: b('ยาฆ่าหญ้า (เช่น พาราควอต ไกลโฟเซต)', 'Weed killer / herbicide (e.g. paraquat, glyphosate)'),
  insecticide: b('ยาฆ่าแมลง (เช่น ออร์กาโนฟอสเฟต คาร์บาเมต)', 'Insecticide (e.g. organophosphates, carbamates)'),
  fungicide_other_pesticide: b('ยากำจัดเชื้อรา / ยาฆ่าหนู / สารกำจัดศัตรูพืชอื่น', 'Fungicide / rodenticide / other pesticide'),
  solvent_paint: b('ตัวทำละลาย ทินเนอร์ สี กาว หมึกพิมพ์', 'Solvents, thinner, paint, glue, ink'),
  acid_alkali: b('กรดหรือด่าง (เช่น น้ำยาล้างโลหะ ชุบโลหะ)', 'Acids or alkalis (e.g. metal cleaning, plating)'),
  heavy_metal: b('โลหะหนัก (ตะกั่ว ปรอท แคดเมียม สารหนู)', 'Heavy metals (lead, mercury, cadmium, arsenic)'),
  dust_silica: b('ฝุ่นหิน ฝุ่นซิลิกา ฝุ่นปูน', 'Stone, silica or cement dust'),
  welding_fume: b('ควันเชื่อมโลหะ', 'Welding fumes'),
  formaldehyde: b('ฟอร์มาลดีไฮด์ (กาว ไม้อัด น้ำยาดองศพ)', 'Formaldehyde (glue, plywood, preservatives)'),
  other_chemical: b('สารเคมีอื่น ๆ', 'Other chemicals'),
};

export const PHYSICAL_LABELS: Record<OccPhysical, Bi> = {
  noise: b('เสียงดัง', 'Loud noise'),
  heat: b('ความร้อน', 'Heat'),
  vibration: b('แรงสั่นสะเทือน', 'Vibration'),
  cold: b('ความเย็น / ห้องเย็น', 'Cold / cold rooms'),
};
