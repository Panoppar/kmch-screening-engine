// Reference cases for the screening engine. A backend written in another
// language must give the same rule_version results for these fixtures; a Node
// backend can run this file as is (`npm test`).
import { describe, expect, it } from 'vitest';
import { PATIENT_PRESETS } from './fixtures/patientPresets';
import { BOOKABLE_PACKAGE_IDS, RULE_VERSION, scoreScreening, toCamel, toSnake } from '../src/engine';

describe('screening engine', () => {
  it.each(PATIENT_PRESETS.map((p) => [p.id, p] as const))('%s scores without error', (_id, p) => {
    const out = scoreScreening({ pathway: 'whole', targetedModule: null, answers: p.data });
    expect(out.ruleVersion).toBe(RULE_VERSION);
    expect(out.flags.length).toBe(out.carePlan.redFlags.length);
    for (const f of out.flags) {
      expect(['chronic', 'dependency']).toContain(f.flagGroup);
      expect(f.foundTh.length).toBeGreaterThan(0);
      expect(f.recommendedActionTh.length).toBeGreaterThan(0);
    }
  });

  it('answers and care plans survive the snake_case round trip of the API', () => {
    for (const p of PATIENT_PRESETS) {
      expect(toCamel(toSnake(p.data))).toEqual(p.data);
      const { carePlan } = scoreScreening({ pathway: 'whole', targetedModule: null, answers: p.data });
      expect(toCamel(toSnake(carePlan))).toEqual(carePlan);
    }
  });

  it('suggests one hospital age programme by age band', () => {
    const age = (a: number) => {
      const base = PATIENT_PRESETS.find((p) => p.id === 'healthy-young-adult')!.data;
      return scoreScreening({ pathway: 'whole', targetedModule: null, answers: { ...base, ageYears: a } })
        .recommendedPackageCodes.filter((c) => BOOKABLE_PACKAGE_IDS.includes(c) && c.startsWith('PKG-'));
    };
    expect(age(22)).toEqual(['PKG-U30']);
    expect(age(35)).toEqual(['PKG-2039']);
    expect(age(45)).toEqual(['PKG-4049']);
    expect(age(55)).toEqual(['PKG-50UP']);
  });

  it('flags and suggested packages per fixture (snapshot for other implementations)', () => {
    const table = PATIENT_PRESETS.map((p) => {
      const out = scoreScreening({ pathway: 'whole', targetedModule: null, answers: p.data });
      return {
        id: p.id,
        flags: out.flags.map((f) => f.flagCode),
        planTimeWindow: out.carePlan.planTimeWindow,
        items: out.carePlan.items.map((i) => i.key).sort(),
        packages: out.recommendedPackageCodes,
      };
    });
    expect(table).toMatchSnapshot();
  });
});

describe('5-disease medical certificate', () => {
  it('is suggested for licence, study and job ages, once', () => {
    const base = PATIENT_PRESETS.find((p) => p.id === 'healthy-young-adult')!.data;
    const certs = (a: number) =>
      scoreScreening({ pathway: 'whole', targetedModule: null, answers: { ...base, ageYears: a } })
        .recommendedPackageCodes.filter((c) => c.startsWith('CERT'));
    expect(certs(16)).toEqual(['CERT-5']);
    expect(certs(18)).toEqual(['CERT-5']);
    expect(certs(22)).toEqual(['CERT-5']);
    expect(certs(35)).toEqual([]);
    expect(BOOKABLE_PACKAGE_IDS).toContain('CERT-5');
  });
});
