/**
 * Сверка с контрольными ответами (Тест №3 и №4). Для генераторов перебираем случайные варианты,
 * пока не выпадут данные из настоящей контрольной, и сравниваем ответ.
 */
import { describe, expect, it } from 'vitest';
import { GENERATOR_TEMPLATES } from '../src/data/generators';
import {
  bFromMomentum, crossedSpeed, larmorPeriod, meanEmf, radiusRatio, sectionOf, specificChargeFromSpeed,
  twoWiresField, zeroFieldPoint,
} from '../src/learn/physics';
import { Rng } from '../src/lib/random';
import type { SolvedProblem } from '../src/lib/types';

function find(id: string, ...parts: string[]): SolvedProblem {
  const t = GENERATOR_TEMPLATES.find((x) => x.id === id)!;
  const rng = new Rng(2024);
  for (let i = 0; i < 300000; i++) {
    const p = t.make(rng);
    if (parts.every((s) => p.text.includes(s))) return p;
  }
  throw new Error(`${id}: не выпал вариант с ${parts.join(' | ')}`);
}

const close = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b) / Math.abs(b)).toBeLessThan(tol);

describe('Тест №3: контрольные ответы', () => {
  it('B = 2mU/L = 4 мТл', () => {
    close(bFromMomentum(3.3e-26, 2000, 3.3e-20), 4e-3);
    const p = find('lor-momentum-B', '3,3·10⁻²⁶ кг', ' 2 кВ', '3,3·10⁻²⁰');
    close(p.answers[0].value, 4);
  });

  it('U = 20 кВ, v = 2·10⁶ м/с, B = 3,14 мТл → T = 2·10⁻⁵ с', () => {
    close(larmorPeriod(specificChargeFromSpeed(2e6, 20000), 3.14e-3), 2e-5);
    const p = find('lor-period-from-U', ' 20 кВ', '3,14 мТл', '2·10⁶ м/с');
    close(p.answers[0].value, 2e-5);
  });

  it('график I(t) 0→30→20→20→0: ЭДС самоиндукции', () => {
    const I = [0, 30e-3, 20e-3, 20e-3, 0];
    const emf = (L: number, k: number) => L * meanEmf(I[k + 1] - I[k], 5);
    close(emf(1e-3, 3), 4e-6); // 15–20 с, 1 мГн
    close(emf(1e-3, 1), 2e-6); // 5–10 с, 1 мГн
    close(emf(2e-3, 1), 4e-6); // 5–10 с, 2 мГн
  });

  it('I₁ = 4I₂, токи противоположны → участок d, и поле там правда 0', () => {
    const x = zeroFieldPoint(4, 1, 1, true)!;
    expect(sectionOf(x, 1)).toBe('d');
    expect(Math.abs(twoWiresField(x, 4, 1, 1, true))).toBeLessThan(1e-12);
    // сонаправленные: между, ближе к меньшему
    expect(sectionOf(zeroFieldPoint(4, 1, 1, false)!, 1)).toBe('c');
    expect(sectionOf(zeroFieldPoint(1, 3, 1, false)!, 1)).toBe('b');
    expect(sectionOf(zeroFieldPoint(1, 4, 1, true)!, 1)).toBe('a');
    const p = find('wires-zero-point', 'противоположно', 'I₁ = 4I₂');
    expect(p.answers[0].options![p.answers[0].value]).toBe('d');
  });

  it('E = 50 кВ/м, B = 0,2 Тл → v = 2,5·10⁵ м/с', () => {
    close(crossedSpeed(50e3, 0.2), 2.5e5);
    const p = find('lor-crossed-fields', 'индукцией 0,2 Тл', '50 кВ/м', 'скорость');
    close(p.answers[0].value, 2.5e5);
  });

  it('вариант 38: U = 800 В, B = 50 мТл, E = 20 кВ/м → q/m = 10⁸ Кл/кг', () => {
    const p = find('lor-crossed-fields', '800 В', '50 мТл', '20 кВ/м');
    close(p.answers[0].value, 1e8);
  });

  it('протон и электрон: R_p/R_e = √1836 ≈ 43', () => {
    close(radiusRatio(1836, 1, 1, 1), 42.85);
    const p = find('lor-radius-ratio', 'Протон и электрон');
    close(p.answers[0].value, 42.85);
  });

  it('вариант 21: электрон, U = 300 В, r = 4 мм, I = 5 А → F ≈ 4,1·10⁻¹⁶ Н', () => {
    const p = find('lor-electron-near-wire', ' 300 В', ' 4 мм', 'ток 5 А');
    close(p.answers[0].value, 4.1e-16);
  });

  it('проводник на нитях: B от нас → ток L→M, на нас → M→L', () => {
    const pin = find('amp-hanging-rod', 'направлен от нас');
    expect(pin.answers[0].options![pin.answers[0].value]).toBe('от L к M');
    const pout = find('amp-hanging-rod', 'направлен к нам');
    expect(pout.answers[0].options![pout.answers[0].value]).toBe('от M к L');
  });

  it('отрицательный заряд по току — от провода, против тока — к проводу', () => {
    const a = find('lor-direction-near-wire', 'отрицательный', 'в направлении тока');
    expect(a.answers[0].options![a.answers[0].value]).toBe('от провода');
    const b = find('lor-direction-near-wire', 'отрицательный', 'против направления');
    expect(b.answers[0].options![b.answers[0].value]).toBe('к проводу');
  });
});

describe('Тест №4: контрольные ответы', () => {
  it('A = 6 см, ω = 3, v_max при t = 0 → x = 0,06·sin 3t', () => {
    const p = find('kr-osc-equation', 'A = 6 см', 'ω = 3 рад/с', 'скорости');
    expect(p.answers[0].value).toBe(0); // sin
    close(p.answers[1].value, 0.06);
    close(p.answers[2].value, 3);
  });

  it('A = 10 см, ν = 2 Гц, смещение максимально → x = 0,1·cos 4πt', () => {
    const p = find('kr-osc-equation', 'A = 10 см', 'ν = 2 Гц', 'смещение');
    expect(p.answers[0].value).toBe(1); // cos
    close(p.answers[2].value, 4 * Math.PI);
  });

  it('графики: x_max = 0,1 м, a_max = 10 м/с² → T ≈ 0,63 с, ν ≈ 1,6 Гц', () => {
    const t = GENERATOR_TEMPLATES.find((x) => x.id === 'kr-osc-graphs')!;
    const rng = new Rng(1);
    const seen = { T: false, nu: false };
    for (let i = 0; i < 5000 && !(seen.T && seen.nu); i++) {
      const p = t.make(rng);
      const fig = p.figure!;
      if (fig.type !== 'graphs') continue;
      const xMax = Math.max(...fig.panels[0].yTicks);
      const aMax = -Math.min(...fig.panels[1].yTicks);
      if (Math.abs(xMax - 0.1) > 1e-9 || Math.abs(aMax - 10) > 1e-9) continue;
      if (p.answers[0].unit === 'с') { close(p.answers[0].value, 0.628); seen.T = true; }
      else { close(p.answers[0].value, 1.59); seen.nu = true; }
    }
    expect(seen).toEqual({ T: true, nu: true });
  });

  it('x = 0,2·sin 10t, m = 8 кг → E_k max = 16 Дж', () => {
    const p = find('kr-osc-ek-max', 'm = 8 кг', '0{,}2\\sin\\,10t');
    close(p.answers[0].value, 16);
  });

  it('ξ = 0,2·sin(3,14t − 62,8x) → v = 0,05 м/с, λ = 0,1 м, ν = 0,5 Гц', () => {
    const eq = '0{,}2\\sin(3{,}14t - 62{,}8x)';
    close(find('kr-wave-read', eq, 'скорость').answers[0].value, 0.05);
    close(find('kr-wave-read', eq, 'длину волны').answers[0].value, 0.1);
    close(find('kr-wave-read', eq, 'частоту').answers[0].value, 0.5);
  });

  it('уравнение волны по данным', () => {
    const check = (p: SolvedProblem, A: number, w: number, k: number) => {
      close(p.answers[0].value, A);
      close(p.answers[1].value, w);
      close(p.answers[2].value, k);
    };
    check(find('kr-wave-write', 'период колебаний 2 с и скорость 3 м/с', 'Амплитуда 10 см'), 0.1, Math.PI, Math.PI / 3);
    check(find('kr-wave-write', 'период колебаний 2 с и длина волны 5 м', 'Амплитуда 10 см'), 0.1, Math.PI, 0.4 * Math.PI);
    check(find('kr-wave-write', 'частота колебаний 5 Гц и длина волны 1 м', 'Амплитуда 10 см'), 0.1, 10 * Math.PI, 2 * Math.PI);
    // и запись ответа через π
    const p = find('kr-wave-write', 'период колебаний 2 с и скорость 3 м/с', 'Амплитуда 10 см');
    expect(p.steps.at(-1)).toContain(String.raw`\pi\,t - \pi/3\,x`);
  });
});
