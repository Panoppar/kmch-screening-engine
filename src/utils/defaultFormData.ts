import type { ScreeningFormData } from '../types/screening';

/** Blank slate for the screening form; unanswered scale items use -1 so
 * "not answered yet" is distinguishable from a real zero score (G1 rule). */
export function createDefaultFormData(): ScreeningFormData {
  return {
    consentGiven: null,
    ageYears: null,
    sex: null,
    pregnant: null,
    gestationalWeeks: null,
    personType: null,
    coverageSchemes: [],
    throughContract: null,
    employerName: '',
    occupation: '',
    postalCode: '',
    geoId: null,
    subdistrict: '',
    district: '',
    childrenInCare: [],

    chronicConditions: [],
    chronicOtherText: '',
    vaccineAffectingConditions: [],
    onDmHtMed: null,
    dmHtFollowup6m: null,
    complications: [],
    complicationNewThisMonth: null,
    familyHistory: [],
    familyHistoryOther: '',
    familyHxDiabetes: null,
    medCount: null,
    admit12m: 0,
    er12m: 0,

    liveAlone: null,
    helpWhenSick: null,
    selfcareTasks: [],
    selfcareAbility: null,

    vaccineHistory: [],

    weightKg: null,
    heightCm: null,
    waistCm: null,
    measurementSource: 'self_report',
    lastFbs: null,
    lastFastingAtLeast8h: null,
    lastHba1cPercent: null,
    lastSbp: null,
    lastDbp: null,
    lastHr: null,

    smoking: null,
    quitReady: null,
    smokingProducts: [],
    tobaccoTypes: [],
    auditC: [null, null, null],


    adlGateAnswer: null,
    memoryGateAnswer: null,
    workGateAnswer: null,

    st5: new Array(5).fill(-1),
    auditFull: new Array(7).fill(-1),

    barthelItems: new Array(10).fill(-1),

    occJobTitle: '',
    occYears: null,
    occHazards: [],
    occRiskLevelEmployer: null,
    occWorkSetting: null,
    occIndustries: [],
    occIndustryOther: '',
    occChemicals: [],
    occChemicalOther: '',
    occPhysical: [],


    elderInCare: null,
    eldersInCare: [],
    ad8Self: new Array(8).fill(null),
  };
}
