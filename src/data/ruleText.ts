// Display Spec v0.2 §3.4 / §6 `display_text.csv`: what the person reads for
// each rule. Written from the service user's point of view - no scores,
// colours, level names or rule codes (D2), no labels such as "obese" (D9).
// Draft wording [P]: hospital staff should review before real use (Q5).

import type { Bi, CardKey } from './planItems';

export interface RuleText {
  /** What to do. May contain {procedure} / {age} placeholders. */
  action: Bi;
  /** Why, in everyday words. */
  reason: Bi;
  sensitive?: boolean;
  /** Wording that replaces `action` / `reason` when the rule fills a specific card. */
  cards?: Partial<Record<CardKey, { action?: Bi; reason?: Bi }>>;
}

const t = (th: string, en: string): Bi => ({ th, en });

export const RULE_TEXT: Record<string, RuleText> = {
  'CR-C1-1': {
    action: t('ติดตามโรคประจำตัวกับแพทย์ตามนัด', 'Keep your regular check-ups for your health conditions'),
    reason: t('คุณมีโรคประจำตัว การพบแพทย์ต่อเนื่องช่วยให้คุมโรคได้ดี', 'You have a long-term condition; regular visits keep it well controlled'),
  },
  'CR-C1-2': {
    action: t('พบแพทย์เพื่อดูแลโรคประจำตัวอย่างใกล้ชิด', 'See a doctor for closer care of your health conditions'),
    reason: t('โรคประจำตัวของคุณต้องการการดูแลใกล้ชิดขึ้น', 'Your conditions need closer follow-up'),
    cards: {
      care: {
        action: t('ควรเข้ารับคำปรึกษากับทีมดูแลต่อเนื่อง เพื่อวางแผนการดูแลที่บ้าน', 'Come for advice from the continuing-care team to plan care at home'),
        reason: t('ช่วยวางแผนการดูแลที่บ้านควบคู่กับการรักษา', 'Helps plan care at home alongside your treatment'),
      },
    },
  },
  'CR-C1-3': {
    action: t('ควรเข้ารับคำปรึกษากับทีมดูแลต่อเนื่องโดยเร็ว', 'Come for advice from the continuing-care team soon'),
    reason: t('คุณต้องการคนช่วยในชีวิตประจำวัน ทีมจะช่วยวางแผนการดูแลที่บ้าน', 'You need help with daily life; the team will plan care at home'),
  },
  'CR-C2-0': {
    action: t('ตรวจน้ำตาลและความดันตามรอบ', 'Check blood sugar and blood pressure regularly'),
    reason: t('ค่าที่วัดวันนี้อยู่ในเกณฑ์ปกติ ตรวจเป็นระยะเพื่อเฝ้าระวัง', 'Today\'s readings are normal; keep checking from time to time'),
  },
  'CR-C2-1a': {
    action: t('ปรับอาหารและออกกำลังกาย แล้วตรวจน้ำตาลซ้ำ', 'Adjust food and exercise, then recheck your blood sugar'),
    reason: t('น้ำตาลในเลือดสูงกว่าปกติเล็กน้อย', 'Your blood sugar is slightly above normal'),
  },
  'CR-C2-1b': {
    action: t('ตรวจน้ำตาลเพิ่มเติมแบบละเอียด', 'Have a more detailed blood sugar test'),
    reason: t('น้ำตาลอยู่ในช่วงที่ควรตรวจซ้ำให้แน่ใจ ว่าเริ่มเสี่ยงเบาหวานหรือไม่', 'Your sugar is in a range that should be rechecked to see if you are at risk of diabetes'),
  },
  'CR-C2-1c': {
    action: t('วัดความดันที่บ้านเป็นประจำ', 'Check your blood pressure at home regularly'),
    reason: t('ความดันสูงกว่าปกติเล็กน้อย', 'Your blood pressure is slightly above normal'),
  },
  'CR-C2-2': {
    action: t('ตรวจน้ำตาลสะสมและพบแพทย์ตามนัด', 'Check long-term blood sugar and keep your appointments'),
    reason: t('ติดตามว่ายาที่ใช้ยังคุมโรคได้ดี', 'To confirm your medicines are still working well'),
  },
  'CR-C2-3': {
    action: t('พบแพทย์ปรับการรักษา และตรวจตา เท้า ไต', 'See a doctor to adjust treatment, and check eyes, feet and kidneys'),
    reason: t('น้ำตาลหรือความดันสูงกว่าเป้าหมาย', 'Your blood sugar or blood pressure is above target'),
  },
  'CR-C2-4': {
    action: t('พบแพทย์ปรับการรักษา และตรวจตา เท้า ไต', 'See a doctor to adjust treatment, and check eyes, feet and kidneys'),
    reason: t('น้ำตาลหรือความดันสูงกว่าเป้าหมายค่อนข้างมาก', 'Your blood sugar or blood pressure is well above target'),
    cards: {
      care: {
        action: t('ควรเข้ารับคำปรึกษากับทีมดูแลต่อเนื่อง เพื่อวางแผนการดูแลที่บ้าน', 'Come for advice from the continuing-care team to plan care at home'),
        reason: t('ช่วยดูแลต่อเนื่องที่บ้านเมื่อค่าสูงกว่าเป้าหมายมาก', 'Support at home while your readings are well above target'),
      },
    },
  },
  'CR-C2-5a': {
    action: t('ควรพบแพทย์โดยเร็วเพื่อตรวจประเมินภาวะแทรกซ้อน', 'See a doctor soon to assess the complication'),
    reason: t('ตรวจพบโรคแทรกซ้อนที่ควรได้รับการดูแลโดยเร็ว', 'A complication was found that needs prompt care'),
  },
  'CR-C2-5b': {
    action: t('ติดตามโรคแทรกซ้อนกับแพทย์', 'Follow up your complications with your doctor'),
    reason: t('ดูแลไม่ให้โรคแทรกซ้อนรุนแรงขึ้น', 'To stop complications from getting worse'),
  },
  'CR-C2-6': {
    action: t('ตรวจน้ำตาลหลังอดอาหารซ้ำ เพื่อยืนยันผล', 'Repeat a fasting blood sugar test to confirm'),
    reason: t('น้ำตาลที่วัดได้สูง ควรตรวจซ้ำก่อนสรุปว่าเป็นเบาหวาน', 'Your sugar reading was high; confirm it before deciding whether it is diabetes'),
  },
  'CR-C3-1': {
    action: t('กายภาพบำบัดและทีมดูแลต่อเนื่อง', 'Physiotherapy and the continuing-care team'),
    reason: t('ช่วยให้ทำกิจวัตรประจำวันได้ดีขึ้น', 'Helps you manage daily activities better'),
  },
  'CR-C3-2': {
    action: t('ควรเข้ารับการประเมินกับทีมดูแลต่อเนื่องโดยเร็ว', 'Come for an assessment with the continuing-care team soon'),
    reason: t('ช่วยวางแผนการดูแลที่บ้าน', 'To plan your care at home'),
  },
  'CR-C3-3': {
    action: t('ควรเข้ารับการติดตามกับทีมดูแลต่อเนื่องทุก 1 เดือน', 'Come for a follow-up with the continuing-care team every month'),
    reason: t('ดูแลต่อเนื่องที่บ้าน', 'Ongoing care at home'),
  },
  'CR-C4-1': {
    action: t('ควรเข้ารับคำปรึกษาเรื่องผู้ช่วยดูแลเมื่อเจ็บป่วย', 'Come for advice about getting help when you are unwell'),
    reason: t('เมื่อเจ็บป่วย อาจยังไม่มีคนช่วยดูแล', 'When you are unwell there may be no one to help you'),
  },
  'CR-C5-1': {
    action: t('ทบทวนยาที่ใช้ทั้งหมด (นำยาทุกชนิดมาด้วย)', 'Review all the medicines you take (bring them all)'),
    reason: t('ใช้ยาหลายชนิด ควรตรวจว่าใช้ร่วมกันได้ปลอดภัย', 'You take several medicines; check they are safe together'),
  },
  'CR-C6-1': {
    action: t('เรียนวิธี{procedure}กับพยาบาล', 'Learn how to do {procedure} with a nurse'),
    reason: t('ให้ทำได้อย่างมั่นใจและปลอดภัย', 'So you can do it confidently and safely'),
  },
  'CR-C7-1': {
    action: t('แนะนำพบแพทย์ที่คลินิกความจำเพื่อประเมินเพิ่มเติม', 'We suggest seeing the memory clinic for a fuller assessment'),
    reason: t('คำตอบแบบสอบถามความจำแนะนำให้ผู้เชี่ยวชาญดูละเอียดอีกครั้ง', 'Your memory questionnaire suggests a specialist should take a closer look'),
    sensitive: true,
  },
  'CR-ELDER-2': {
    action: t('เกร็ดการดูแลผู้สูงอายุ', 'Tips for caring for an older person'),
    reason: t('สำหรับผู้ที่ดูแลหรือใกล้ชิดผู้สูงอายุ', 'For people who care for or are close to an older person'),
  },
  'CR-C8-1': {
    action: t('ฟื้นฟูสมรรถภาพ', 'Rehabilitation'),
    reason: t('ช่วยให้ร่างกายกลับมาทำงานได้ดีขึ้น', 'Helps your body recover function'),
  },
  'CR-C8-NA': {
    action: t('พยาบาลจะประเมินความต้องการการดูแลเพิ่มเติม', 'A nurse will assess any extra care you need'),
    reason: t('ดูว่าต้องการความช่วยเหลือด้านใดบ้าง', 'To see what kind of help would suit you'),
  },
  'CR-C9-1': {
    action: t('วิธีจัดการความเครียด และทำแบบประเมินซ้ำ', 'Ways to manage stress, and a repeat check'),
    reason: t('ดูแลความเครียดในช่วงนี้', 'To look after the stress you have been feeling'),
    sensitive: true,
  },
  'CR-C9-2': {
    action: t('พูดคุยกับผู้ให้คำปรึกษา', 'Talk with a counselor'),
    reason: t('ช่วยดูแลความรู้สึกและความเครียด', 'Support for how you feel and for stress'),
    sensitive: true,
  },
  'CR-C10-AGE': {
    action: t('ตรวจตามช่วงอายุ', 'Check-ups for your age'),
    reason: t('แนะนำสำหรับอายุและเพศของคุณ', 'Recommended for your age and sex'),
    cards: {
      checkup: {
        action: t('วัดความดันโลหิตตามรอบ', 'Regular blood pressure check'),
        reason: t('ควรวัดความดันเป็นระยะตั้งแต่อายุ 15 ปีขึ้นไป', 'Blood pressure should be checked regularly from age 15'),
      },
    },
  },
  'CR-C10-DM': {
    action: t('ตรวจน้ำตาลหลังอดอาหาร', 'Fasting blood sugar test'),
    reason: t('คัดกรองเบาหวานตามความเสี่ยง', 'Diabetes screening based on your risk'),
  },
  'CR-C10-OCC': {
    action: t('ตรวจสุขภาพตามลักษณะงาน', 'Work-related health check'),
    reason: t('งานของคุณมีปัจจัยเสี่ยงที่ควรตรวจเป็นระยะ', 'Your work has hazards that call for regular checks'),
  },
  'CR-C10-SMK1': {
    action: t('เมื่อพร้อมเลิกบุหรี่ โทรปรึกษาฟรี 1600', 'When you are ready to quit smoking, call 1600 for free'),
    reason: t('การเลิกบุหรี่ช่วยลดความเสี่ยงโรคหัวใจ ปอด และมะเร็ง', 'Quitting lowers the risk of heart disease, lung disease and cancer'),
  },
  'CR-C10-SMK2': {
    action: t('นัดวันเลิกบุหรี่และรับคำปรึกษา', 'Set a quit date and get counseling'),
    reason: t('คุณพร้อมเลิกบุหรี่แล้ว ช่วงเริ่มต้นสำคัญที่สุด', 'You are ready to quit; the first weeks matter most'),
  },
  'CR-C10-ALC1': {
    action: t('ความรู้เรื่องการดื่มอย่างปลอดภัย', 'Safe-drinking information'),
    reason: t('ข้อมูลเพื่อดูแลสุขภาพ', 'Information to look after your health'),
    sensitive: true,
  },
  'CR-C10-ALC2': {
    action: t('คำแนะนำการดื่มอย่างปลอดภัย', 'Advice on drinking more safely'),
    reason: t('ลดความเสี่ยงต่อสุขภาพ', 'Lowers risks to your health'),
    sensitive: true,
  },
  'CR-C10-ALC3': {
    action: t('ควรเข้ารับคำปรึกษาเรื่องการดื่ม และตรวจติดตามตามนัด', 'Come for advice about drinking and keep your follow-up'),
    reason: t('ลดผลกระทบต่อสุขภาพ', 'Reduces effects on your health'),
    sensitive: true,
  },
  'CR-C10-ALC4': {
    action: t('พบแพทย์เพื่อดูแลเรื่องการดื่ม', 'See a doctor about your drinking'),
    reason: t('ควรได้รับการดูแลจากผู้เชี่ยวชาญ', 'A specialist can help'),
    sensitive: true,
  },
  'CR-C10-OB': {
    action: t('คำแนะนำอาหารและการออกกำลังกาย', 'Food and exercise advice'),
    reason: t('น้ำหนักหรือรอบเอวสูงกว่าเกณฑ์สุขภาพ ซึ่งเพิ่มความเสี่ยงเบาหวานและความดัน', 'Your weight or waist is above the healthy range, which raises diabetes and blood pressure risk'),
  },
  'CR-C10-CHILD': {
    action: t('วัคซีนและตรวจพัฒนาการของเด็กอายุ {age} ปี', 'Vaccines and development check for your {age}-year-old child'),
    reason: t('ตามกำหนดของกระทรวงสาธารณสุข', 'As scheduled by the Ministry of Public Health'),
  },
  'CR-NA': {
    action: t('มาประเมินให้ครบ', 'Come in to complete your assessment'),
    reason: t('ข้อมูลยังไม่ครบสำหรับวางแผนการดูแล', 'We do not have enough information yet to plan your care'),
    cards: {
      checkup: {
        action: t('ตรวจสุขภาพพื้นฐานเพื่อดูความเสี่ยงเบาหวานและความดัน', 'Basic check-up to see your diabetes and blood pressure risk'),
        reason: t('ยังไม่มีผลวัดความดัน น้ำตาล หรือรอบเอวล่าสุดของคุณ', 'We do not yet have your latest blood pressure, sugar or waist measurement'),
      },
      memory: {
        action: t('ควรตรวจความจำเบื้องต้นเมื่อมาโรงพยาบาล (ประมาณ 3 นาที)', 'Have a short memory check when you visit (about 3 minutes)'),
        reason: t('แนะนำสำหรับผู้ที่อายุ 60 ปีขึ้นไป หรือสังเกตว่าความจำเปลี่ยนไป', 'Recommended from age 60, or if you have noticed memory changes'),
      },
      assess: {
        action: t('มาทำการประเมินเพิ่มเติมที่โรงพยาบาล', 'Come for an extra assessment at the hospital'),
        reason: t('บางเรื่องต้องประเมินที่โรงพยาบาลจึงจะวางแผนการดูแลได้ครบ', 'Some things need an assessment at the hospital to complete your plan'),
      },
    },
  },
};

/** Order used to pick the "first" rule of a card (urgent clinical rules before general advice). */
export const RULE_PRIORITY: string[] = [
  'CR-C2-5a',
  'CR-C3-2',
  'CR-C2-4',
  'CR-C1-2',
  'CR-C2-3',
  'CR-C2-5b',
  'CR-C1-3',
  'CR-C1-1',
  'CR-C2-2',
  'CR-C2-6',
  'CR-C7-1',
  'CR-C9-2',
  'CR-C3-1',
  'CR-C3-3',
  'CR-C8-1',
  'CR-C6-1',
  'CR-C5-1',
  'CR-C4-1',
  'CR-C10-ALC4',
  'CR-C10-SMK2',
  'CR-C2-1b',
  'CR-C2-1a',
  'CR-C2-1c',
  'CR-C9-1',
  'CR-NA',
  'CR-C10-ALC3',
  'CR-C10-ALC2',
  'CR-C10-SMK1',
  'CR-C10-DM',
  'CR-C10-OB',
  'CR-C10-OCC',
  'CR-C10-AGE',
  'CR-ELDER-2',
  'CR-C10-CHILD',
  'CR-C8-NA',
];
