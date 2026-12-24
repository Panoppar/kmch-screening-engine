// Red flag catalogue: what each flag means for hospital staff, in plain words.
//
// The engine (utils/carePlanEngine.ts) raises a flag by rule id. This table adds
// what staff read on the admin app: the group the flag belongs to, what was
// found and what is recommended next. Where the flag is routed (which clinic or
// team) is NOT decided here: the backend looks it up in its `flag_routes`
// table so the hospital can change destinations without a code change.

import type { RedFlagAlert } from '../types/screening';

export type FlagGroup = 'chronic' | 'dependency';

export const FLAG_GROUP_LABELS: Record<FlagGroup, { th: string; en: string }> = {
  chronic: { th: 'โรคเรื้อรัง', en: 'Chronic disease' },
  dependency: { th: 'ภาวะพึ่งพิง', en: 'Dependency' },
};

export interface FlagDefinition {
  /** Rule id that raises the flag (also stored as flag_code). */
  code: string;
  group: FlagGroup;
  /** What was found, written for hospital staff. */
  found: { th: string; en: string };
  /** What is recommended next, written for hospital staff. */
  recommendedAction: { th: string; en: string };
  /** Suggested destination, only used to seed flag_routes. */
  suggestedRoute: { th: string; en: string };
}

export const FLAG_DEFINITIONS: Record<string, FlagDefinition> = {
  'CR-C2-5a': {
    code: 'CR-C2-5a',
    group: 'chronic',
    found: {
      th: 'ผู้ป่วยเบาหวานหรือความดันโลหิตสูงมีภาวะแทรกซ้อนเกิดขึ้นใหม่ หรือไม่ได้ติดตามการรักษากับแพทย์เกิน 6 เดือน',
      en: 'Diabetes or hypertension with a new complication, or no doctor follow-up for more than 6 months',
    },
    recommendedAction: {
      th: 'ส่งต่อคลินิกโรคเรื้อรัง เพื่อนัดประเมินภาวะแทรกซ้อนและติดตามการรักษา',
      en: 'Refer to the chronic disease clinic to assess the complication and resume follow-up',
    },
    suggestedRoute: { th: 'คลินิกโรคเรื้อรัง', en: 'Chronic disease clinic' },
  },
  'CR-C3-2': {
    code: 'CR-C3-2',
    group: 'dependency',
    found: {
      th: 'ช่วยเหลือตนเองไม่ได้ (ติดเตียง) และไม่มีผู้ดูแลประจำ หรือมีผู้ดูแลเพียงบางเวลา',
      en: 'Bed-bound and without a regular caregiver (help only sometimes or none)',
    },
    recommendedAction: {
      th: 'ส่งต่อทีมดูแลต่อเนื่องที่บ้าน เพื่อประเมินความต้องการผู้ดูแลและวางแผนการดูแล',
      en: 'Refer to the home continuing-care team to assess caregiver needs and plan care',
    },
    suggestedRoute: { th: 'ทีมดูแลต่อเนื่องที่บ้าน', en: 'Home continuing-care team' },
  },
};

/** Staff-facing description of one raised flag. Unknown codes fall back to the engine message. */
export function describeFlag(alert: RedFlagAlert): FlagDefinition {
  return (
    FLAG_DEFINITIONS[alert.ruleId] ?? {
      code: alert.ruleId,
      group: 'chronic',
      found: { th: alert.messageTh, en: alert.messageEn },
      recommendedAction: { th: 'ทบทวนผลคัดกรองและพิจารณาส่งต่อ', en: 'Review the result and consider referral' },
      suggestedRoute: { th: 'ยังไม่กำหนด', en: 'Not set' },
    }
  );
}
