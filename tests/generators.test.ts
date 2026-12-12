import { describe, expect, it } from 'vitest';
import { GENERATOR_TEMPLATES } from '../src/data/generators';
import { TOPIC_IDS } from '../src/data/topics';
import { Rng } from '../src/lib/random';

const RUNS = 200;

/** Типы из задания, которые обязаны быть в генераторе. */
const REQUIRED_IDS = [
  'osc-amax', 'osc-vavg-quarter', 'osc-k-from-energy', 'osc-m-from-energy', 'osc-I-from-energy', 'osc-initial-phase',
  'osc-amplitude-initial', 'osc-xva-at-time',
  'pend-spring-force', 'pend-physical-I', 'pend-reduced-length', 'pend-rod-with-ball', 'pend-ring', 'pend-potential-cos',
  'damp-amplitude-times', 'damp-tau-from-N', 'damp-tau-from-decrement', 'damp-Ne', 'damp-beta-from-period', 'damp-decrement-from-tau',
  'wave-v-lambda-nu', 'wave-phase-difference', 'em-n-from-lambda-nu', 'em-nu-refraction', 'em-lambda-tir', 'em-nu-eps-lambda',
  'em-displacement-current', 'em-conduction-ratio', 'em-B-from-E', 'em-E-from-H', 'em-eps-from-EH', 'em-poynting-from-H',
  'em-energy-through-area', 'em-H-from-intensity', 'em-E-point-source',
  'int-young', 'int-plate-in-beam', 'int-film-min-thickness', 'int-newton-radius', 'int-newton-spacing',
  'diff-count-maxima', 'diff-angle-highest-order', 'diff-symmetric-maxima', 'diff-lines-per-cm', 'diff-angle-from-angle',
  'diff-wavelength-ratio', 'diff-spectra-overlap',
  'pol-brewster-from-eps', 'pol-eps-from-angle', 'pol-tan-from-tir', 'pol-sun-height', 'pol-absorbing-polaroid',
  'pol-two-polaroids', 'pol-three-polaroids', 'pol-four-polaroids', 'pol-angle-from-fractions',
  // Тест №3
  'emi-self-graph', 'emi-flux-graph', 'amp-hanging-rod', 'lor-crossed-fields', 'lor-momentum-B', 'lor-radius-ratio',
  'lor-period-from-U', 'lor-electron-near-wire', 'wires-zero-point', 'lor-direction-near-wire',
  // Тест №4
  'kr-osc-equation', 'kr-osc-graphs', 'kr-osc-ek-max', 'kr-wave-read', 'kr-wave-write',
];

describe('генератор задач', () => {
  it('все обязательные шаблоны на месте, id уникальны, каждая тема покрыта', () => {
    const ids = GENERATOR_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of REQUIRED_IDS) expect(ids, `нет шаблона ${id}`).toContain(id);
    for (const topic of TOPIC_IDS) expect(GENERATOR_TEMPLATES.some((t) => t.topic === topic)).toBe(true);
  });

  for (const template of GENERATOR_TEMPLATES) {
    it(`${template.id}: ${RUNS} случайных вариантов корректны`, () => {
      // safeAsin/safeAcos/safeSqrt бросают исключение при |sin| > 1 или отрицательном корне —
      // так что успешная генерация уже означает, что синус ≤ 1.
      const rng = new Rng(12345 + template.id.length * 7919);
      for (let i = 0; i < RUNS; i++) {
        const p = template.make(rng);
        expect(p.text.length).toBeGreaterThan(20);
        expect(p.answers.length).toBeGreaterThan(0);
        expect(p.steps.length).toBeGreaterThan(0);
        expect(p.hint.length).toBeGreaterThan(5);
        expect(p.text).not.toMatch(/NaN|undefined|Infinity/);
        for (const step of p.steps) expect(step).not.toMatch(/NaN|undefined|Infinity/);
        for (const a of p.answers) {
          expect(Number.isFinite(a.value), `${template.id}: ответ ${a.value}`).toBe(true);
          if (a.kind === 'choice') {
            expect(Number.isInteger(a.value), `${template.id}: индекс варианта`).toBe(true);
            expect(a.value).toBeGreaterThanOrEqual(0);
            expect(a.value).toBeLessThan(a.options?.length ?? 0);
            continue;
          }
          if (!a.signed) expect(a.value, `${template.id}: ответ должен быть > 0`).toBeGreaterThan(0);
          else expect(Math.abs(a.value)).toBeGreaterThan(0);
          if (a.kind === 'angle') {
            const deg = a.unit === 'рад' ? (a.value * 180) / Math.PI : a.value;
            expect(deg, `${template.id}: угол ${deg}°`).toBeGreaterThan(0);
            expect(deg, `${template.id}: угол ${deg}°`).toBeLessThan(180);
          }
        }
      }
    });
  }
});
