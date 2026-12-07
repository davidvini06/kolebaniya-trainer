import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/lib/checkAnswer';
import { parseAnswer } from '../src/lib/parseAnswer';

const value = (s: string, unit = '') => parseAnswer(s, unit)?.value;

describe('разбор ответа', () => {
  it.each([
    ['2,5', 2.5], ['2.5', 2.5], ['2e8', 2e8], ['2E8', 2e8], ['2·10^8', 2e8], ['2*10^8', 2e8], ['2×10^8', 2e8],
    ['2∙10^8', 2e8], ['5,77·10^14', 5.77e14], ['10^-3', 1e-3], ['1,5·10⁻³', 1.5e-3], ['2·10⁸', 2e8],
    ['1/6', 1 / 6], ['-3', -3], ['−3,2', -3.2], [' 7,9 ', 7.9], ['3(1+1)', 6], ['2^3^2', 512],
  ])('%s → %d', (input, expected) => {
    expect(value(input)).toBeCloseTo(expected, 10);
  });

  it('понимает π', () => {
    expect(value('π/12')).toBeCloseTo(Math.PI / 12);
    expect(value('pi/6')).toBeCloseTo(Math.PI / 6);
    expect(value('2π')).toBeCloseTo(2 * Math.PI);
    expect(parseAnswer('π/12')?.radians).toBe(true);
  });

  it('отрезает единицу поля и распознаёт градусы', () => {
    expect(value('160 Н/м', 'Н/м')).toBe(160);
    expect(value('14,1 см', 'см')).toBe(14.1);
    expect(parseAnswer('60°')).toEqual({ value: 60, degrees: true, radians: false });
    expect(parseAnswer('60 градусов')?.degrees).toBe(true);
    expect(parseAnswer('1,05 рад')?.radians).toBe(true);
  });

  it('отклоняет мусор', () => {
    for (const s of ['', 'abc', '2..3', '(2', '2+', '1/0']) expect(parseAnswer(s)).toBeNull();
  });
});

describe('проверка ответа (допуск 3 %)', () => {
  it('числа', () => {
    const spec = { value: 7.896, unit: 'м/с²' };
    expect(checkAnswer('7,9', spec).status).toBe('correct');
    expect(checkAnswer('7.7', spec).status).toBe('correct');
    expect(checkAnswer('7.6', spec).status).toBe('wrong');
    expect(checkAnswer('', spec).status).toBe('empty');
    expect(checkAnswer('??', spec).status).toBe('invalid');
    expect(checkAnswer('5,77e14', { value: 5.7735e14, unit: 'Гц' }).status).toBe('correct');
    expect(checkAnswer('5,77·10^14', { value: 5.7735e14, unit: 'Гц' }).status).toBe('correct');
  });

  it('углы: градусы и радианы', () => {
    const phase = { value: Math.PI / 12, unit: 'рад', kind: 'angle' as const };
    for (const s of ['π/12', 'pi/12', '0,2618', '15', '15°', '0,26 рад']) expect(checkAnswer(s, phase).status, s).toBe('correct');
    expect(checkAnswer('5π/12', phase).status).toBe('wrong');

    const deg = { value: 60, unit: '°', kind: 'angle' as const };
    for (const s of ['60', '60°', 'π/3', '1,047']) expect(checkAnswer(s, deg).status, s).toBe('correct');
    expect(checkAnswer('30', deg).status).toBe('wrong');
  });
});
