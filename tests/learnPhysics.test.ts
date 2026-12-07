import { describe, expect, it } from 'vitest';
import {
  dampedOmega, forcedAmplitude, gratingIntensity, gratingMaxOrder, mathPendulumPeriod, oscillatorStep,
  physPendulumPeriod, polaroidChain, reducedLength, resonanceOmega, rodInertia, springEnergies, standing,
  wavelengthToRgb, youngIntensity, emB0, emMeanPoynting,
} from '../src/learn/physics';

describe('физика моделей учебника', () => {
  it('энергия пружинного маятника сохраняется', () => {
    for (let t = 0; t < 5; t += 0.37) {
      const { ek, ep, e } = springEnergies(0.5, 20, 0.1, 0.3, t);
      expect(ek + ep).toBeCloseTo(e, 10);
    }
  });

  it('RK4 без силы и трения сохраняет период 2π/ω₀, с трением амплитуда падает как e^{−βt}', () => {
    const w0 = 3, dt = 1e-3;
    let s = { x: 1, v: 0, t: 0 };
    const T = (2 * Math.PI) / w0;
    while (s.t < T - dt / 2) s = oscillatorStep(s, dt, w0, 0, 0, 0);
    expect(s.x).toBeCloseTo(1, 5);

    const beta = 0.2;
    const w = dampedOmega(w0, beta);
    s = { x: 1, v: -beta, t: 0 }; // x = e^{−βt}cos ωt → ẋ(0) = −β
    const Td = (2 * Math.PI) / w;
    while (s.t < Td - dt / 2) s = oscillatorStep(s, dt, w0, beta, 0, 0);
    expect(s.x).toBeCloseTo(Math.exp(-beta * Td), 4);
  });

  it('численное решение выходит на амплитуду вынужденных колебаний', () => {
    const w0 = 2, beta = 0.3, f0 = 1, W = 1.5, dt = 2e-3;
    let s = { x: 0, v: 0, t: 0 };
    let maxX = 0;
    while (s.t < 60) {
      s = oscillatorStep(s, dt, w0, beta, f0, W);
      if (s.t > 50) maxX = Math.max(maxX, Math.abs(s.x));
    }
    expect(maxX).toBeCloseTo(forcedAmplitude(f0, w0, beta, W), 3);
  });

  it('резонанс: максимум A(Ω) при Ω = √(ω₀² − 2β²)', () => {
    const w0 = 2, beta = 0.4;
    const Wr = resonanceOmega(w0, beta);
    const A = (W: number) => forcedAmplitude(1, w0, beta, W);
    expect(A(Wr)).toBeGreaterThan(A(Wr - 0.01));
    expect(A(Wr)).toBeGreaterThan(A(Wr + 0.01));
    expect(Number.isNaN(resonanceOmega(1, 0.8))).toBe(true);
  });

  it('маятники: стержень на конце — T = 2π√(2L/3g), приведённая длина 2L/3', () => {
    const m = 1, L = 0.9;
    const I = rodInertia(m, L, L / 2);
    expect(physPendulumPeriod(I, m, L / 2)).toBeCloseTo(2 * Math.PI * Math.sqrt((2 * L) / (3 * 9.8)), 10);
    expect(reducedLength(I, m, L / 2)).toBeCloseTo((2 * L) / 3, 10);
    expect(mathPendulumPeriod(reducedLength(I, m, L / 2))).toBeCloseTo(physPendulumPeriod(I, m, L / 2), 10);
  });

  it('стоячая волна: узлы при kx = π/2', () => {
    expect(standing(1, 1, 2, Math.PI / 4, 0.3)).toBeCloseTo(0, 12);
  });

  it('ЭМ-волна: B₀ = E₀√ε/c (№207: ε = 4, E₀ = 3 В/м → 20 нТл), ⟨S⟩ из H₀', () => {
    expect(emB0(3, 4)).toBeCloseTo(2e-8, 12);
    expect(emMeanPoynting(377 * 0.013, 1)).toBeCloseTo((377 * 0.013 ** 2) / 2, 3);
  });

  it('Юнг: максимум в центре, минимум через половину полосы', () => {
    expect(youngIntensity(1e-3, 1, 500e-9, 0)).toBe(4);
    expect(youngIntensity(1e-3, 1, 500e-9, 0.25e-3)).toBeCloseTo(0, 10);
  });

  it('решётка: главные максимумы при d sinθ = mλ, m_max = ⌊d/λ⌋', () => {
    const d = 2e-6, lambda = 500e-9;
    expect(gratingIntensity(10, d, d / 3, lambda, 0)).toBe(1);
    expect(gratingIntensity(10, d, 0, lambda, lambda / d)).toBeCloseTo(1, 10);
    expect(gratingIntensity(10, d, 0, lambda, lambda / d / 10)).toBeCloseTo(0, 10);
    expect(gratingMaxOrder(d, lambda)).toBe(3); // d/λ = 4 ровно → 4-й порядок под 90° не виден
    expect(gratingMaxOrder(2.1e-6, lambda)).toBe(4);
  });

  it('поляроиды: Малюс и поглощение (№241: 0,4·(0,8·cos²30°)³ ≈ 0,0864)', () => {
    expect(polaroidChain([0, 60])[1]).toBeCloseTo(0.125, 12);
    const chain = polaroidChain([0, 30, 60, 90], 0.2);
    expect(chain[0]).toBeCloseTo(0.4, 12);
    expect(chain[3]).toBeCloseTo(0.4 * (0.8 * 0.75) ** 3, 12);
  });

  it('цвет по длине волны в [0, 1]', () => {
    for (let nm = 380; nm <= 780; nm += 5) for (const c of wavelengthToRgb(nm)) expect(c >= 0 && c <= 1).toBe(true);
  });
});
