// AD8 (Ascertain Dementia 8) item wording.
//
// PLACEHOLDER: Cognitive Screening Spec v1.0 §2.1 forbids translating or
// rewording AD8 ourselves - the official AD8-Thai text must come from its
// developers (Ramathibodi) and the AD8 owner (Washington University) first
// (spec §10, permission not yet requested). Until then each item below is the
// spec's own topic summary, keyed AD8_TH_Q1..Q8, so the screens can be built
// and tested. Replace the text only; the keys and scoring stay.

import type { Ad8Response } from '../types/screening';
import type { Bi } from './planItems';

export const AD8_ITEMS: Array<{ id: string; text: Bi }> = [
  { id: 'AD8_TH_Q1', text: { th: 'การตัดสินใจเรื่องต่าง ๆ', en: 'Making decisions' } },
  { id: 'AD8_TH_Q2', text: { th: 'ความสนใจในงานอดิเรกหรือกิจกรรมที่เคยทำ', en: 'Interest in hobbies and activities' } },
  { id: 'AD8_TH_Q3', text: { th: 'การพูดหรือถามซ้ำ ๆ', en: 'Repeating the same things' } },
  { id: 'AD8_TH_Q4', text: { th: 'การเรียนรู้วิธีใช้เครื่องมือหรือเครื่องใช้ใหม่', en: 'Learning how to use a tool or appliance' } },
  { id: 'AD8_TH_Q5', text: { th: 'การจำเดือนหรือปีที่เป็นอยู่', en: 'Remembering the correct month or year' } },
  { id: 'AD8_TH_Q6', text: { th: 'การจัดการเรื่องเงินที่ซับซ้อน', en: 'Handling complicated money matters' } },
  { id: 'AD8_TH_Q7', text: { th: 'การจำนัดหมาย', en: 'Remembering appointments' } },
  { id: 'AD8_TH_Q8', text: { th: 'ปัญหาด้านความคิดหรือความจำในชีวิตประจำวัน', en: 'Everyday thinking or memory problems' } },
];

export const AD8_INSTRUCTION: Bi = {
  th: 'ในช่วงหลายปีที่ผ่านมา มีการเปลี่ยนแปลง (แย่ลง) จากเดิมเพราะปัญหาความคิดหรือความจำในเรื่องต่อไปนี้หรือไม่ (ถ้าเปลี่ยนเพราะปัญหาร่างกาย เช่น ปวดข้อ สายตา ไม่นับว่าเปลี่ยน)',
  en: 'Over the last several years, has there been a change (for the worse) in the following because of thinking or memory problems? (Changes due to physical problems such as joint pain or eyesight do not count.)',
};

export const AD8_OPTIONS: Array<{ value: Ad8Response; label: Bi }> = [
  { value: 'yes_change', label: { th: 'เปลี่ยนไป (แย่ลง)', en: 'Yes, a change' } },
  { value: 'no_change', label: { th: 'ไม่เปลี่ยน', en: 'No change' } },
  { value: 'na_dont_know', label: { th: 'ไม่ทราบ', en: "Don't know" } },
];

/** Cut-offs (spec §2.1): relative / carer answering vs the person answering about themselves. */
export const AD8_CUTOFF_SELF = 2;
