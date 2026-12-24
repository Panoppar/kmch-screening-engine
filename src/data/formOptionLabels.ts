// Shared bilingual labels for enum-valued form fields, so the review
// summary (and anywhere else that renders a stored value back to the user)
// never shows a raw internal value like "diabetes" or "current".
import type { ChronicGroup, Sex, SmokingStatus, TobaccoType, FamilyCondition } from '../types/screening';

export const SEX_LABELS: Record<Sex, { th: string; en: string }> = {
  male: { th: 'ชาย', en: 'Male' },
  female: { th: 'หญิง', en: 'Female' },
};

export const CHRONIC_LABELS: Record<ChronicGroup, { th: string; en: string }> = {
  none: { th: 'ไม่มีโรคประจำตัว', en: 'No chronic condition' },
  diabetes: { th: 'เบาหวาน', en: 'Diabetes' },
  hypertension: { th: 'ความดันโลหิตสูง', en: 'Hypertension' },
  ckd: { th: 'ไตเรื้อรัง', en: 'Chronic kidney disease' },
  ihd: { th: 'โรคหัวใจขาดเลือด', en: 'Ischemic heart disease' },
  stroke: { th: 'อัมพฤกษ์/หลอดเลือดสมอง', en: 'Stroke' },
  copd_asthma: { th: 'ปอดอุดกั้นเรื้อรัง/หอบหืด', en: 'COPD/Asthma' },
  cancer: { th: 'มะเร็ง', en: 'Cancer' },
  other: { th: 'โรคอื่น ๆ', en: 'Other condition' },
};

export const SMOKING_LABELS: Record<SmokingStatus, { th: string; en: string }> = {
  never: { th: 'ไม่เคยสูบ', en: 'Never smoked' },
  former: { th: 'เคยสูบ แต่เลิกแล้ว', en: 'Former smoker' },
  current: { th: 'ปัจจุบันยังสูบ', en: 'Currently smoking' },
};

export const TOBACCO_LABELS: Record<TobaccoType, { th: string; en: string }> = {
  cigarette: { th: 'บุหรี่ซอง (ซิกาแรต)', en: 'Manufactured cigarettes' },
  rolled: { th: 'ยาเส้น (มวนเอง)', en: 'Hand-rolled tobacco' },
  yatang: { th: 'ยาตั้ง', en: 'Yatang (loose-leaf tobacco)' },
  cigar: { th: 'ซิการ์', en: 'Cigar' },
  pipe: { th: 'ไปป์ / กล้องยาสูบ', en: 'Pipe' },
  khilo: { th: 'บุหรี่ใบจาก / ขี้โล้', en: 'Leaf-wrapped (khilo)' },
  other: { th: 'อื่น ๆ', en: 'Other' },
};

/** Direct-family history choices (HistoryStep 'family' page, ReviewStep). */
export const FAMILY_OPTIONS: Array<{ value: FamilyCondition; th: string; en: string }> = [
  { value: 'none', th: 'ไม่มีโรคประจำตัว', en: 'No conditions' },
  { value: 'diabetes', th: 'เบาหวาน', en: 'Diabetes' },
  { value: 'hypertension', th: 'ความดันโลหิตสูง', en: 'High blood pressure' },
  { value: 'heart', th: 'โรคหัวใจ', en: 'Heart disease' },
  { value: 'cancer', th: 'มะเร็ง', en: 'Cancer' },
  { value: 'thalassemia', th: 'ธาลัสซีเมีย / พาหะธาลัสซีเมีย', en: 'Thalassemia / thalassemia carrier' },
  { value: 'g6pd', th: 'ภาวะพร่องเอนไซม์ G6PD (จี-ซิกส์-พีดี)', en: 'G6PD deficiency' },
  { value: 'color_blind', th: 'ตาบอดสี', en: 'Colour blindness' },
  { value: 'other', th: 'อื่น ๆ', en: 'Other' },
];
