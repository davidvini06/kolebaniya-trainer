import { describe, expect, it } from 'vitest';
import { BOOK_PROBLEMS } from '../src/data/problems';
import { DISPUTED_NUMBERS, SOLUTIONS } from '../src/data/solutions';
import { isClose } from '../src/lib/checkAnswer';

/**
 * Числовые ответы пособия (в единицах поля ввода). Для задачи с двумя ответами — массив.
 * Углы — в тех единицах, в которых задан ответ решения (° или рад).
 */
const BOOK_ANSWERS: Record<number, number | number[]> = {
  168: 7.9, 169: 1 / 6, 170: 6, 171: 160, 172: 0.1, 173: 0.032, 174: Math.PI / 12, 175: Math.PI / 6,
  176: 8, 177: 1, 178: 2, 179: 50, 180: 25, 181: 0.05, 182: 5, 183: 2.5, 184: 0.025, 185: 2.62,
  186: 0.63, 187: 79, 189: [5, 10], 191: 1.36, 193: 10, 194: 14.1, 195: 1, 196: 1.46,
  197: 340, 198: 16, 199: 1.5, 200: 5e14, 201: 5.77e14, 202: 300, 203: 5e14, 204: 5, 205: 3, 206: 150,
  207: 20, 208: 1.51, 209: 2, 210: 4, 211: 31.8, 212: 1.14, 213: 1.03, 214: 8,
  215: 600, 217: 3, 218: 100, 219: 0.69, 220: 80, 221: 0.39,
  222: 9, 223: 8, 224: 60, 225: 60, 226: 4000, 227: 48.6, 228: 1.22, 229: 600,
  231: 1.41, 232: 60, 234: 3, 235: 30, 236: 2.5, 237: 60, 238: 3.56, 239: 60, 240: 60, 241: 11.6,
};

/** Спорные задачи: тест фиксирует собственный расчёт (ответ пособия с ним не сходится или отсутствует). */
const OWN_ANSWERS: Record<number, number> = {
  188: 1.84, // пособие: 2,5 с
  192: 2.13, // пособие: 1,07 с
  216: 0.909, // в пособии ответа нет
  230: 76.2, // пособие: 65,7°
  233: 5.04, // пособие: ≈ 4
};

const SYMBOLIC = [190];

describe('задачи пособия 168–241', () => {
  it('извлечены все 74 задачи с темами и условиями', () => {
    expect(BOOK_PROBLEMS.map((p) => p.number)).toEqual(Array.from({ length: 74 }, (_, i) => 168 + i));
    for (const p of BOOK_PROBLEMS) {
      expect(p.text.length).toBeGreaterThan(30);
      expect(p.topic).toBeGreaterThanOrEqual(1);
      expect(p.topic).toBeLessThanOrEqual(8);
    }
  });

  it('звёздочки совпадают с пособием', () => {
    const starred = BOOK_PROBLEMS.filter((p) => p.star).map((p) => p.number);
    expect(starred).toEqual([191, 192, 195, 209, 210, 211, 212, 213, 214, 230]);
  });

  it('у каждой задачи есть решение, и каждая задача покрыта тестом', () => {
    for (const p of BOOK_PROBLEMS) {
      expect(SOLUTIONS[p.number], `нет решения для ${p.number}`).toBeTypeOf('function');
      const covered = p.number in BOOK_ANSWERS || p.number in OWN_ANSWERS || SYMBOLIC.includes(p.number);
      expect(covered, `задача ${p.number} не покрыта тестом`).toBe(true);
    }
  });

  it('список спорных задач: 188, 192, 216, 230, 233', () => {
    expect(DISPUTED_NUMBERS.sort((a, b) => a - b)).toEqual([188, 192, 216, 230, 233]);
  });

  for (const [n, expected] of Object.entries(BOOK_ANSWERS)) {
    it(`№${n}: решение даёт ответ пособия (±3 %)`, () => {
      const s = SOLUTIONS[Number(n)]();
      const list = Array.isArray(expected) ? expected : [expected];
      expect(s.answers).toHaveLength(list.length);
      s.answers.forEach((a, i) => {
        expect(isClose(a.value, list[i]), `получено ${a.value}, ожидалось ${list[i]}`).toBe(true);
      });
      expect(s.disputed).toBeUndefined();
    });
  }

  for (const [n, expected] of Object.entries(OWN_ANSWERS)) {
    it(`№${n} (спорная): фиксируем собственный расчёт ≈ ${expected}`, () => {
      const s = SOLUTIONS[Number(n)]();
      expect(s.answers).toHaveLength(1);
      expect(Math.abs(s.answers[0].value - expected) / expected).toBeLessThan(0.005);
      expect(Boolean(s.disputed) || Boolean(s.missingBookAnswer)).toBe(true);
    });
  }

  it('№190 (в общем виде): T = 2π√(m/(a²U₀)) совпадает с численной второй производной U', () => {
    const s = SOLUTIONS[190]();
    expect(s.symbolic).toBeDefined();
    const m = 0.3, U0 = 2, a = 5, h = 1e-4;
    const U = (x: number) => U0 * (1 - Math.cos(a * x));
    const k = (U(h) - 2 * U(0) + U(-h)) / h ** 2;
    expect(isClose(2 * Math.PI * Math.sqrt(m / k), 2 * Math.PI * Math.sqrt(m / (a ** 2 * U0)), 1e-4)).toBe(true);
  });

  it('у 174 и 175 ответы пособия: π/12 и π/6 (а не 5π/12 из конспекта)', () => {
    expect(SOLUTIONS[174]().answers[0]).toMatchObject({ unit: 'рад', kind: 'angle' });
    expect(SOLUTIONS[174]().answers[0].value).toBeCloseTo(Math.PI / 12, 10);
    expect(SOLUTIONS[175]().answers[0].value).toBeCloseTo(Math.PI / 6, 10);
  });
});
