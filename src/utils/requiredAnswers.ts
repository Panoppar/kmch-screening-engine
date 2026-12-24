import type { ScreeningFormData, StepId } from '../types/screening';
import { AD8_PARTS, AUDIT_PARTS, BARTHEL_PARTS, hasDmHtFollowup, historyPartSlugs } from './stepParts';

type Lang = 'th' | 'en';
type Miss = [th: string, en: string];

const blank = (s: string) => s.trim() === '';
const range = ([from, to]: [number, number]) => Array.from({ length: to - from }, (_, i) => from + i);

/**
 * Questions on one page that must be answered before "Next" works. Only
 * questions the rules or the plan really need are required; optional ones
 * (waist, blood pressure, hospital stays, job years...) stay skippable, and
 * every required question offers a "not sure" style answer where one makes sense.
 * Returns the short names of what is still missing (empty = page is complete).
 */
export function missingAnswers(
  stepId: StepId | undefined,
  part: number,
  d: ScreeningFormData,
  module: string | null | undefined,
  lang: Lang,
): string[] {
  const m: Miss[] = [];
  const need = (ok: boolean, th: string, en: string) => {
    if (!ok) m.push([th, en]);
  };

  switch (stepId) {
    case 'demographics':
      if (part === 0) {
        need(d.ageYears != null, 'อายุ', 'Age');
        need(d.sex != null, 'เพศ', 'Sex');
        if (d.sex === 'female') need(d.pregnant != null, 'การตั้งครรภ์', 'Pregnancy');
        need(d.personType != null, 'ประเภทผู้รับบริการ', 'Who you are');
      } else if (part === 1) {
        need(d.coverageSchemes.length > 0, 'สิทธิการรักษา', 'Health coverage');
        need(d.throughContract != null, 'การมารับบริการ', 'How you came');
        if (d.throughContract === 'yes') need(d.employerName.trim().length > 0, 'ชื่อบริษัทหรือหน่วยงาน', 'Company or organisation name');
      } else if (part === 2) {
        need(d.postalCode.length === 5, 'รหัสไปรษณีย์ 5 หลัก', '5-digit postal code');
      }
      break;

    case 'module-basics':
      need(d.ageYears != null, 'อายุ', 'Age');
      need(d.sex != null, 'เพศ', 'Sex');
      if ((module === 'vaccines' || module === 'metabolic') && d.sex === 'female')
        need(d.pregnant != null, 'การตั้งครรภ์', 'Pregnancy');
      if (module === 'memory') need(d.memoryGateAnswer != null, 'เรื่องความจำ', 'Memory question');
      need(d.coverageSchemes.length > 0, 'สิทธิการรักษา', 'Health coverage');
      need(d.postalCode.length === 5, 'รหัสไปรษณีย์ 5 หลัก', '5-digit postal code');
      break;

    case 'history': {
      const slug = historyPartSlugs(hasDmHtFollowup(d))[part];
      if (slug === 'chronic') {
        need(d.chronicConditions.length > 0, 'โรคประจำตัว (ถ้าไม่มี เลือก "ไม่มี")', 'Long-term conditions (choose "None" if none)');
        if (d.chronicConditions.includes('other'))
          need(!blank(d.chronicOtherText), 'ระบุว่าโรคอื่น ๆ คือโรคอะไร', 'Name the other condition');
      } else if (slug === 'vaccineConditions') {
        need(d.vaccineAffectingConditions.length > 0, 'ความเสี่ยงที่มีผลต่อการแนะนำวัคซีน (ถ้าไม่มี เลือก "ไม่มี")', 'Risks affecting vaccine advice (choose "None" if none)');
      } else if (slug === 'dmHt') {
        need(d.onDmHtMed != null, 'การกินยาเบาหวาน/ความดัน', 'Diabetes/BP medicine');
        need(d.dmHtFollowup6m != null, 'การพบแพทย์ตามนัด', 'Doctor follow-up');
        need(d.complications.length > 0, 'โรคแทรกซ้อน', 'Complications');
        if (d.complications.some((c) => c !== 'unknown' && c !== 'none'))
          need(d.complicationNewThisMonth != null, 'เพิ่งทราบโรคแทรกซ้อนหรือไม่', 'Newly found complication');
      } else if (slug === 'family') {
        need(d.familyHistory.length > 0, 'โรคในครอบครัว (ถ้าไม่มี เลือก "ไม่มีโรคประจำตัว")', 'Family history (choose "No conditions" if none)');
        if (d.familyHistory.includes('other'))
          need(!blank(d.familyHistoryOther), 'ระบุโรคอื่น ๆ ในครอบครัว', 'Name the other family condition');
      }
      break;
    }

    case 'anthro':
      if (part === 0) {
        need(d.weightKg != null, 'น้ำหนัก', 'Weight');
        need(d.heightCm != null, 'ส่วนสูง', 'Height');
      }
      break;

    case 'lifestyle':
      if (part === 0) {
        need(d.smoking != null, 'การสูบบุหรี่', 'Smoking');
        if (d.smoking === 'current' || d.smoking === 'former')
          need(d.smokingProducts.length > 0, 'ชนิดของบุหรี่', 'What you smoke');
        if (d.smokingProducts.includes('tobacco'))
          need(d.tobaccoTypes.length > 0, 'ชนิดของบุหรี่ใบยา', 'Kind of tobacco');
        if (d.smoking === 'current') need(d.quitReady != null, 'อยากเลิกหรือไม่', 'Wish to quit');
      } else if (part === 1) {
        need(d.auditC[0] != null, 'ข้อ 1 ดื่มบ่อยแค่ไหน', 'Q1 how often');
        if (d.auditC[0] != null && d.auditC[0] !== 0) {
          need(d.auditC[1] != null, 'ข้อ 2 ดื่ม 1 ครั้งประมาณเท่าไร', 'Q2 how much each time');
        }
      }
      break;

    case 'audit-full':
      need((AUDIT_PARTS[part] ?? []).every((i) => d.auditFull[i] >= 0), 'ทุกข้อในหน้านี้', 'Every question on this page');
      break;

    case 'st5':
      need(d.st5.every((v) => v >= 0), 'ทั้ง 5 ข้อ', 'All 5 questions');
      break;

    case 'triage-gates':
      need(d.adlGateAnswer != null, 'ข้อ 9.1', 'Question 9.1');
      need(d.memoryGateAnswer != null, 'ข้อ 9.2', 'Question 9.2');
      break;

    case 'occ-risk':
      if (part === 0) {
        need(d.workGateAnswer != null, 'งานของท่าน (ถ้าไม่ได้ทำงาน เลือก "ไม่ได้ทำงาน")', 'Your work (choose "Not working" if so)');
      } else if (part === 1) {
        need(d.occWorkSetting != null, 'ลักษณะงาน', 'Work setting');
        if (d.occWorkSetting === 'factory') {
          need(d.occIndustries.length > 0, 'ประเภทโรงงาน', 'Kind of factory');
          if (d.occIndustries.includes('other_industry'))
            need(!blank(d.occIndustryOther), 'ระบุประเภทสินค้า/งาน', 'Name the product / work');
        }
      } else if (part === 2) {
        if (d.occHazards.includes('chemical')) {
          need(d.occChemicals.length > 0, 'สารเคมีที่สัมผัส', 'Chemicals');
          if (d.occChemicals.includes('other_chemical'))
            need(!blank(d.occChemicalOther), 'ระบุชื่อสารเคมีอื่น ๆ', 'Name the other chemical');
        }
        if (d.occHazards.includes('physical')) need(d.occPhysical.length > 0, 'สิ่งแวดล้อมทางกายภาพ', 'Physical conditions');
        need(d.occRiskLevelEmployer != null, 'ระดับความเสี่ยงที่นายจ้างแจ้ง (ไม่ทราบก็เลือกได้)', 'Employer risk level ("Not sure" is fine)');
      }
      break;

    case 'dependents':
      need(d.childrenInCare.every((c) => c.ageYears != null), 'อายุเด็กทุกคน', 'Age of every child');
      need(d.elderInCare != null, 'ผู้สูงอายุที่ท่านดูแล', 'Older people in your care');
      need(d.eldersInCare.every((e) => e.ageYears != null), 'อายุผู้สูงอายุทุกคน', 'Age of every older person');
      break;

    case 'barthel-adl':
      need((BARTHEL_PARTS[part] ?? []).every((i) => d.barthelItems[i] >= 0), 'ทุกข้อในหน้านี้', 'Every question on this page');
      break;

    case 'ad8-self':
      need(range(AD8_PARTS[part] ?? [0, 0]).every((i) => d.ad8Self[i] != null), 'ทุกข้อในหน้านี้', 'Every question on this page');
      break;

    case 'caregiver':
      need(d.helpWhenSick != null, 'มีคนช่วยดูแลเมื่อเจ็บป่วยไหม', 'Help when sick');
      need(d.selfcareTasks.length > 0, 'สิ่งที่ต้องทำเองที่บ้าน (ถ้าไม่มี เลือก "ไม่มี")', 'Tasks at home (choose "None" if none)');
      if (d.selfcareTasks.length > 0 && !d.selfcareTasks.includes('none'))
        need(d.selfcareAbility != null, 'ทำได้เองหรือไม่', 'Can you do them');
      break;
  }
  return m.map(([th, en]) => (lang === 'th' ? th : en));
}
