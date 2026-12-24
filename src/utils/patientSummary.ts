// Plain-language health summary for the service user (replaces the table of
// "C1-C10 / 7-colour traffic light" levels). Each row says WHAT was looked at
// (blood sugar, blood pressure, daily activities...), how it looks, and what
// to do about it. Behaviour is described as advice, never as a label (D9).

import type { Bi } from '../data/planItems';
import type { CarePlan, ScreeningFormData } from '../types/screening';

export type Tone = 'good' | 'watch' | 'act' | 'info';

export interface SummaryRow {
  key: string;
  title: Bi;
  reading?: string;
  text: Bi;
  tone: Tone;
  /** Short result word(s) shown on the card, e.g. "ปกติ", "สูงเล็กน้อย"; the sentence in `text` is for the detail view. */
  result: Bi;
}

const b = (th: string, en: string): Bi => ({ th, en });

function level(plan: CarePlan, code: string): string {
  return plan.characteristics.find((c) => c.code === code)?.level ?? 'not_assessed';
}

export function buildPatientSummary(plan: CarePlan, data: ScreeningFormData): SummaryRow[] {
  const rows: SummaryRow[] = [];
  const s = plan.signals;
  const hasDm = data.chronicConditions.includes('diabetes');

  // ---- overall ----
  const overall: Record<string, Omit<SummaryRow, 'key' | 'title'>> = {
    S1: {
      tone: 'good', result: b('ปกติ', 'Normal'),
      text: b('สุขภาพโดยรวมดี ยังไม่พบโรคประจำตัว และค่าที่ให้ไว้อยู่ในเกณฑ์', 'Overall health looks good: no long-term condition and your readings are in range'),
    },
    S2: {
      tone: 'good', result: b('ควบคุมได้', 'Under control'),
      text: b('มีโรคประจำตัวและดูแลได้ดี ควรพบแพทย์ตามนัดต่อเนื่อง', 'You have a long-term condition that is under control; keep your regular appointments'),
    },
    S3: {
      tone: 'act', result: b('ควรพบแพทย์', 'See a doctor'),
      text: b('โรคประจำตัวหรือค่าที่ให้ไว้ต้องการการดูแลจากแพทย์ให้เร็วขึ้น', 'Your conditions or readings need a doctor\'s attention sooner'),
    },
    S4: {
      tone: 'act', result: b('ต้องมีคนช่วยดูแล', 'Needs help'),
      text: b('ตอนนี้ต้องมีคนช่วยในชีวิตประจำวัน ทีมงานจะช่วยวางแผนการดูแลต่อเนื่อง', 'You need help with daily life now; the team will plan ongoing care'),
    },
    S0: {
      tone: 'info', result: b('ข้อมูลไม่ครบ', 'Incomplete'),
      text: b('ข้อมูลยังไม่ครบ จึงยังสรุปภาพรวมไม่ได้ เมื่อตรวจวัดเพิ่มแล้วจะสรุปให้', 'Some information is missing, so we cannot give an overall picture yet'),
    },
  };
  rows.push({ key: 'overall', title: b('ภาพรวมสุขภาพ', 'Overall health'), ...overall[plan.c1Status] });

  // ---- blood sugar ----
  const glucoseReading =
    s.fbs != null
      ? `${s.fbs} mg/dL`
      : data.lastHba1cPercent != null
        ? `HbA1c ${data.lastHba1cPercent}%`
        : undefined;
  const undiagnosedHigh = !hasDm && s.fbs != null && s.fbs >= 126;
  const glucose: Record<string, Omit<SummaryRow, 'key' | 'title' | 'reading'>> = {
    not_assessed: {
      tone: 'info', result: b('ยังไม่มีผล', 'No result yet'),
      text: b('ยังไม่มีผลน้ำตาลหลังงดอาหาร จึงยังประเมินไม่ได้ แนะนำให้ตรวจที่โรงพยาบาล', 'No fasting sugar result yet, so we cannot judge it; a test at the hospital is recommended'),
    },
    normal: {
      tone: 'good', result: b('ปกติ', 'Normal'),
      text: b('อยู่ในเกณฑ์ปกติ (ต่ำกว่า 100 mg/dL เมื่องดอาหาร)', 'Normal (below 100 mg/dL when fasting)'),
    },
    slightly_high: {
      tone: 'watch', result: s.controlled ? b('ควบคุมได้', 'Under control') : b('สูงเล็กน้อย', 'Slightly high'),
      text: s.controlled
        ? b('ควบคุมได้ดีด้วยการรักษาที่ใช้อยู่', 'Well controlled with your current treatment')
        : b('สูงกว่าปกติเล็กน้อย ยังไม่ถึงระดับเบาหวาน แต่ควรปรับอาหาร ออกกำลังกาย และตรวจซ้ำ', 'A little above normal – not diabetes range, but adjust food and exercise and recheck'),
    },
    high: {
      tone: undiagnosedHigh ? 'act' : 'watch', result: b('สูง', 'High'),
      text: undiagnosedHigh
        ? b('สูง ควรตรวจน้ำตาลหลังอดอาหารซ้ำเพื่อยืนยันว่าเป็นเบาหวานหรือไม่', 'High – repeat a fasting sugar test to confirm whether this is diabetes')
        : b('สูงกว่าเป้าหมายการรักษา ควรพบแพทย์เพื่อปรับการรักษา', 'Above your treatment target – see a doctor to adjust treatment'),
    },
    very_high: {
      tone: 'act', result: b('สูงมาก', 'Very high'),
      text: undiagnosedHigh
        ? b('สูงมาก ควรตรวจซ้ำและพบแพทย์โดยเร็ว', 'Very high – repeat the test and see a doctor soon')
        : b('สูงกว่าเป้าหมายการรักษาค่อนข้างมาก ควรพบแพทย์เพื่อปรับการรักษา', 'Well above your treatment target – see a doctor to adjust treatment'),
    },
  };
  // Blood sugar is not asked in the form; the row appears only once a station or MedHIS value exists.
  if (s.glucose !== 'not_assessed') {
    rows.push({
      key: 'glucose',
      title: b('ระดับน้ำตาลในเลือด', 'Blood sugar'),
      reading: glucoseReading,
      ...glucose[s.glucose],
    });
  }

  // ---- blood pressure ----
  const bpReading = s.sbp != null && s.dbp != null ? `${s.sbp}/${s.dbp} mmHg` : undefined;
  const bp: Record<string, Omit<SummaryRow, 'key' | 'title' | 'reading'>> = {
    not_assessed: {
      tone: 'info', result: b('ยังไม่มีผล', 'No result yet'),
      text: b('ยังไม่มีผลความดัน แนะนำให้วัดที่จุดคัดกรองเมื่อมาโรงพยาบาล', 'No blood pressure reading yet; have it measured at the screening point'),
    },
    normal: { tone: 'good', result: b('ปกติ', 'Normal'), text: b('อยู่ในเกณฑ์ปกติ (ต่ำกว่า 120/80)', 'Normal (below 120/80)') },
    slightly_high: {
      tone: 'watch', result: s.controlled ? b('ควบคุมได้', 'Under control') : b('สูงเล็กน้อย', 'Slightly high'),
      text: s.controlled
        ? b('ควบคุมได้ดีด้วยการรักษาที่ใช้อยู่', 'Well controlled with your current treatment')
        : b('สูงกว่าปกติเล็กน้อย ควรลดเค็ม ออกกำลังกาย และวัดความดันที่บ้านเป็นประจำ', 'A little above normal – cut salt, exercise and check at home regularly'),
    },
    high: {
      tone: 'watch', result: b('สูง', 'High'),
      text: b('สูงกว่าเป้าหมาย ควรพบแพทย์เพื่อปรับการรักษา', 'Above target – see a doctor to adjust treatment'),
    },
    very_high: {
      tone: 'act', result: b('สูงมาก', 'Very high'),
      text: b('สูงกว่าเป้าหมายค่อนข้างมาก ควรพบแพทย์โดยเร็ว', 'Well above target – see a doctor soon'),
    },
  };
  rows.push({ key: 'bp', title: b('ความดันโลหิต', 'Blood pressure'), reading: bpReading, ...bp[s.bp] });

  // ---- heart rate (self-reported from the latest check-up) ----
  if (data.lastHr != null) {
    const hr = data.lastHr;
    const normal = hr >= 60 && hr <= 100;
    rows.push({
      key: 'hr',
      title: b('อัตราการเต้นของหัวใจ', 'Heart rate'),
      reading: `${hr} ${'bpm'}`,
      tone: normal ? 'good' : 'watch', result: normal ? b('ปกติ', 'Normal') : hr < 60 ? b('ช้ากว่าปกติ', 'Slow') : b('เร็วกว่าปกติ', 'Fast'),
      text: normal
        ? b('อยู่ในช่วงปกติ (60-100 ครั้ง/นาที)', 'In the normal range (60-100 bpm)')
        : hr < 60
          ? b('ช้ากว่าปกติ ควรวัดซ้ำขณะพัก และตรวจซ้ำในการมารับบริการครั้งถัดไป', 'Slower than usual; measure again at rest and recheck at your next visit')
          : b('เร็วกว่าปกติ ควรวัดซ้ำขณะพัก และตรวจซ้ำในการมารับบริการครั้งถัดไป', 'Faster than usual; measure again at rest and recheck at your next visit'),
    });
  }

  if (s.hasComplication) {
    rows.push({
      key: 'complication',
      title: b('โรคแทรกซ้อน', 'Complications'),
      tone: 'act', result: b('มีโรคแทรกซ้อน', 'Complications'),
      text: b('คุณแจ้งว่ามีโรคแทรกซ้อนจากเบาหวาน/ความดัน ควรได้รับการดูแลจากแพทย์เฉพาะทางต่อเนื่อง', 'You reported complications of diabetes / blood pressure; ongoing specialist care is important'),
    });
  }

  // ---- daily activities (Barthel) ----
  const adl = level(plan, 'C3');
  if (adl === 'social') {
    rows.push({ key: 'adl', title: b('การทำกิจวัตรประจำวัน', 'Daily activities'), tone: 'good', result: b('ปกติ', 'Normal'), text: b('ช่วยเหลือตัวเองในกิจวัตรประจำวันได้ดี', 'You manage daily activities well on your own') });
  } else if (adl === 'home_bound') {
    rows.push({ key: 'adl', title: b('การทำกิจวัตรประจำวัน', 'Daily activities'), tone: 'act', result: b('ต้องมีคนช่วยบางส่วน', 'Needs some help'), text: b('ต้องมีคนช่วยในกิจวัตรบางอย่าง และออกนอกบ้านได้ลำบาก การฟื้นฟูและทีมดูแลต่อเนื่องจะช่วยได้', 'You need help with some activities and find it hard to go out; rehabilitation and the care team can help') });
  } else if (adl === 'bed_bound') {
    rows.push({ key: 'adl', title: b('การทำกิจวัตรประจำวัน', 'Daily activities'), tone: 'act', result: b('ต้องมีคนช่วยเกือบทั้งหมด', 'Needs help with most things'), text: b('ต้องมีคนช่วยดูแลเกือบทุกอย่างในชีวิตประจำวัน ทีมงานจะช่วยวางแผนการดูแล', 'You need help with almost everything; the team will help plan your care') });
  } else if (adl === 'not_assessed') {
    rows.push({ key: 'adl', title: b('การทำกิจวัตรประจำวัน', 'Daily activities'), tone: 'info', result: b('ข้อมูลไม่ครบ', 'Incomplete'), text: b('ยังตอบแบบประเมินกิจวัตรประจำวันไม่ครบ', 'The daily-activities questions are not complete yet') });
  }

  // ---- support at home ----
  if (data.helpWhenSick === 'always') {
    rows.push({ key: 'support', title: b('คนช่วยดูแลเมื่อเจ็บป่วย', 'Help when you are unwell'), tone: 'good', result: b('มีคนดูแลประจำ', 'Always'), text: b('มีคนช่วยดูแลเป็นประจำ', 'You have regular help') });
  } else if (data.helpWhenSick === 'sometimes') {
    rows.push({ key: 'support', title: b('คนช่วยดูแลเมื่อเจ็บป่วย', 'Help when you are unwell'), tone: 'watch', result: b('มีบางเวลา', 'Sometimes'), text: b('มีคนช่วยบางเวลา ถ้าต้องการ ทีมงานช่วยประสานการดูแลเพิ่มได้', 'You have help some of the time; the team can arrange more if you want it') });
  } else if (data.helpWhenSick === 'none') {
    rows.push({ key: 'support', title: b('คนช่วยดูแลเมื่อเจ็บป่วย', 'Help when you are unwell'), tone: 'watch', result: b('ยังไม่มีคนดูแล', 'No one yet'), text: b('ตอนนี้ยังไม่มีคนช่วยดูแลเมื่อเจ็บป่วย ทีมงานช่วยประสานแหล่งช่วยเหลือใกล้บ้านให้ได้', 'You have no one to help when unwell; the team can connect you with support near home') });
  }

  // ---- medicines ----
  if (data.medCount != null) {
    if (data.medCount >= 5) {
      rows.push({
        key: 'medicines',
        title: b('การใช้ยา', 'Medicines'),
        tone: 'watch', result: b('ใช้ยาหลายชนิด', 'Many medicines'),
        text: b(`ใช้ยาประจำ ${data.medCount} รายการ ยาหลายชนิดอาจมีผลต่อกัน ควรให้เภสัชกรช่วยตรวจความปลอดภัย`, `You take ${data.medCount} regular medicines; several together can interact, so a pharmacist check is worthwhile`),
      });
    } else {
      rows.push({
        key: 'medicines',
        title: b('การใช้ยา', 'Medicines'),
        tone: 'good', result: b('ปกติ', 'Normal'),
        text: data.medCount === 0 ? b('ไม่ได้ใช้ยาประจำ', 'No regular medicines') : b(`ใช้ยาประจำ ${data.medCount} รายการ`, `${data.medCount} regular medicine(s)`),
      });
    }
  }

  // ---- home procedures ----
  if (data.selfcareAbility === 'cannot') {
    rows.push({ key: 'selfcare', title: b('การดูแลตนเองที่บ้าน', 'Care at home'), tone: 'watch', result: b('ยังไม่มั่นใจ', 'Not confident'), text: b('มีสิ่งที่ต้องทำเองที่บ้านแต่ยังไม่มั่นใจ พยาบาลสอนวิธีทำให้ได้', 'There are things to do at home that you are unsure about; a nurse can teach you') });
  } else if (data.selfcareAbility === 'can') {
    rows.push({ key: 'selfcare', title: b('การดูแลตนเองที่บ้าน', 'Care at home'), tone: 'good', result: b('ทำได้เอง', 'Can do it'), text: b('ทำสิ่งที่ต้องดูแลที่บ้านได้เอง', 'You can manage your care tasks at home') });
  }

  // ---- memory (never "normal" after a self-rating, and no disease names - spec 6.1) ----
  const memoryTitle = b('ความจำ', 'Memory');
  if (plan.cognitive.level === 'L0') {
    rows.push({ key: 'memory', title: memoryTitle, tone: 'good', result: b('ไม่พบข้อกังวล', 'No concerns found'), text: b('ตอบแบบสอบถามความจำแล้ว ยังไม่มีคำแนะนำเพิ่ม หากสังเกตเห็นการเปลี่ยนแปลง ประเมินซ้ำได้ทุกเมื่อ', 'Memory questionnaire done, no recommendation for now; you can repeat it any time you notice changes') });
  } else if (plan.cognitive.level === 'L1') {
    rows.push({ key: 'memory', title: memoryTitle, tone: 'act', result: b('ควรตรวจเพิ่ม', 'Check further'), text: b('คำตอบแนะนำให้พบผู้เชี่ยวชาญที่คลินิกความจำ', 'Your answers suggest seeing a specialist at the memory clinic') });
  } else if (s.eligibleForCognitiveScreen) {
    rows.push({
      key: 'memory',
      title: memoryTitle,
      tone: 'info', result: b('ยังไม่ได้ทำ', 'Not done yet'),
      text: b('ยังไม่ได้ตอบแบบสอบถามความจำ 8 ข้อ แนะนำให้ทำ (ประมาณ 3 นาที)', 'The 8-question memory questionnaire is not done yet; it takes about 3 minutes'),
    });
  }

  // ---- mood ----
  if (s.c9Level === 'L0') {
    rows.push({ key: 'mood', title: b('อารมณ์และความเครียด', 'Mood and stress'), tone: 'good', result: b('เครียดน้อย', 'Low stress'), text: b('จากคำตอบของคุณ ยังไม่พบสัญญาณที่ต้องกังวล', 'Your answers show no signs of concern') });
  } else if (s.c9Level === 'L1') {
    rows.push({ key: 'mood', title: b('อารมณ์และความเครียด', 'Mood and stress'), tone: 'watch', result: b('เครียดปานกลาง', 'Moderate stress'), text: b('มีบางความรู้สึกที่ควรติดตามต่อ ลองประเมินซ้ำในอีกไม่กี่เดือน', 'Some feelings are worth keeping an eye on; check again in a few months') });
  } else if (['L2', 'L3', 'L4'].includes(s.c9Level)) {
    rows.push({ key: 'mood', title: b('อารมณ์และความเครียด', 'Mood and stress'), tone: 'act', result: b('เครียดมาก', 'High stress'), text: b('ความรู้สึกช่วงนี้อาจกระทบชีวิตประจำวัน การพูดคุยกับผู้ให้คำปรึกษาหรือแพทย์จะช่วยได้', 'How you have been feeling may be affecting daily life; talking to a counselor or doctor can help') });
  }

  // ---- weight (advice, not a label - D9) ----
  const obesityFlag = plan.flags.some((f) => f.code === 'obesity');
  if (s.bmi != null) {
    rows.push({
      key: 'weight',
      title: b('น้ำหนักและรอบเอว', 'Weight and waist'),
      reading: `BMI ${s.bmi.toFixed(1)}`,
      tone: obesityFlag ? 'watch' : 'good', result: obesityFlag ? b('เกินเกณฑ์', 'Above healthy range') : b('ปกติ', 'Normal'),
      text: obesityFlag
        ? b('น้ำหนักหรือรอบเอวสูงกว่าเกณฑ์สุขภาพ ปรับอาหารและออกกำลังกายช่วยลดความเสี่ยงเบาหวานและความดันได้', 'Weight or waist is above the healthy range; food and exercise changes lower diabetes and blood pressure risk')
        : b('อยู่ในเกณฑ์ที่เหมาะสม', 'In a healthy range'),
    });
  }

  // ---- smoking / alcohol (advice) ----
  if (data.smoking === 'current') {
    rows.push({ key: 'smoking', title: b('การสูบบุหรี่', 'Smoking'), tone: 'watch', result: b('สูบบุหรี่', 'Smokes'), text: b('การเลิกบุหรี่ช่วยลดความเสี่ยงโรคหัวใจ ปอด และมะเร็ง มีสายด่วน 1600 โทรปรึกษาฟรี', 'Quitting lowers heart, lung and cancer risk; the free quitline is 1600') });
  }
  if (['II', 'III', 'IV'].includes(s.auditZone)) {
    rows.push({ key: 'alcohol', title: b('การดื่มแอลกอฮอล์', 'Alcohol'), tone: s.auditZone === 'IV' ? 'act' : 'watch', result: s.auditZone === 'IV' ? b('ดื่มมาก ควรรับการบำบัด', 'Heavy drinking') : s.auditZone === 'III' ? b('ดื่มแบบอันตราย', 'Harmful drinking') : b('ดื่มแบบเสี่ยง', 'Risky drinking'), text: b('ควรลดการดื่มลงเพื่อลดผลต่อสุขภาพ เจ้าหน้าที่ให้คำแนะนำได้', 'Cutting down would reduce effects on your health; staff can advise') });
  }

  return rows;
}
