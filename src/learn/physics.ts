/**
 * Физика для интерактивных моделей «Учебника». Чистые функции — их проверяют тесты,
 * а 3D-сцены только рисуют то, что здесь посчитано.
 */
import { C, EPS0, G, MU0 } from '../lib/constants';

export { C, G };

// ---------- гармонические колебания ----------

export function harmonic(A: number, w: number, phi: number, t: number) {
  const phase = w * t + phi;
  return { x: A * Math.cos(phase), v: -A * w * Math.sin(phase), a: -A * w * w * Math.cos(phase) };
}

/** Энергии пружинного маятника в момент t (полная E = kA²/2 не меняется). */
export function springEnergies(m: number, k: number, A: number, phi: number, t: number) {
  const w = Math.sqrt(k / m);
  const { x, v } = harmonic(A, w, phi, t);
  return { ek: (m * v * v) / 2, ep: (k * x * x) / 2, e: (k * A * A) / 2 };
}

// ---------- маятники ----------

export const mathPendulumPeriod = (l: number, g = G) => 2 * Math.PI * Math.sqrt(l / g);

/** Момент инерции стержня длины L относительно оси на расстоянии d от центра (теорема Штейнера). */
export const rodInertia = (m: number, L: number, d: number) => (m * L * L) / 12 + m * d * d;

export const physPendulumPeriod = (I: number, m: number, d: number, g = G) => 2 * Math.PI * Math.sqrt(I / (m * g * d));

/** Приведённая длина: математический маятник такой длины качается синхронно с физическим. */
export const reducedLength = (I: number, m: number, d: number) => I / (m * d);

/** Ускорение маятника без приближения малых углов: θ'' = −(g/l)·sin θ. */
export const pendulumAccel = (theta: number, l: number, g = G) => -(g / l) * Math.sin(theta);

// ---------- затухающие и вынужденные ----------

/** Частота затухающих колебаний ω = √(ω₀² − β²); NaN, если колебаний нет (апериодический режим). */
export const dampedOmega = (w0: number, beta: number) => (w0 > beta ? Math.sqrt(w0 * w0 - beta * beta) : NaN);

/** Амплитуда установившихся вынужденных колебаний; f0 = F₀/m. */
export function forcedAmplitude(f0: number, w0: number, beta: number, W: number): number {
  return f0 / Math.sqrt((w0 * w0 - W * W) ** 2 + 4 * beta * beta * W * W);
}

/** Отставание смещения от силы по фазе, рад (0…π). */
export const forcedPhaseLag = (w0: number, beta: number, W: number) => Math.atan2(2 * beta * W, w0 * w0 - W * W);

/** Резонансная частота Ω_рез = √(ω₀² − 2β²); NaN, если резонанса нет. */
export const resonanceOmega = (w0: number, beta: number) => (w0 * w0 > 2 * beta * beta ? Math.sqrt(w0 * w0 - 2 * beta * beta) : NaN);

export interface OscState { x: number; v: number; t: number }

/** Шаг RK4 для ẍ + 2βẋ + ω₀²x = f₀·cos Ωt. */
export function oscillatorStep(s: OscState, dt: number, w0: number, beta: number, f0: number, W: number): OscState {
  const acc = (x: number, v: number, t: number) => -2 * beta * v - w0 * w0 * x + f0 * Math.cos(W * t);
  const { x, v, t } = s;
  const k1x = v, k1v = acc(x, v, t);
  const k2x = v + (k1v * dt) / 2, k2v = acc(x + (k1x * dt) / 2, v + (k1v * dt) / 2, t + dt / 2);
  const k3x = v + (k2v * dt) / 2, k3v = acc(x + (k2x * dt) / 2, v + (k2v * dt) / 2, t + dt / 2);
  const k4x = v + k3v * dt, k4v = acc(x + k3x * dt, v + k3v * dt, t + dt);
  return {
    x: x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x),
    v: v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
    t: t + dt,
  };
}

// ---------- волны ----------

/** Бегущая волна вдоль +x: ξ = A cos(ωt − kx). */
export const travelling = (A: number, w: number, k: number, x: number, t: number) => A * Math.cos(w * t - k * x);

/** Стоячая волна: ξ = 2A cos kx · cos ωt. */
export const standing = (A: number, w: number, k: number, x: number, t: number) => 2 * A * Math.cos(k * x) * Math.cos(w * t);

// ---------- ЭМ-волны ----------

export const emSpeed = (eps: number, mu = 1) => C / Math.sqrt(eps * mu);

/** Амплитуда индукции B₀ = E₀·√(εμ)/c. */
export const emB0 = (E0: number, eps: number, mu = 1) => (E0 * Math.sqrt(eps * mu)) / C;

/** H₀ = E₀·√(εε₀/(μμ₀)). */
export const emH0 = (E0: number, eps: number, mu = 1) => E0 * Math.sqrt((eps * EPS0) / (mu * MU0));

/** Средний вектор Пойнтинга ⟨S⟩ = E₀H₀/2. */
export const emMeanPoynting = (E0: number, eps: number, mu = 1) => (E0 * emH0(E0, eps, mu)) / 2;

// ---------- интерференция ----------

/** Интенсивность на экране в опыте Юнга (относительно одной щели): 4cos²(π d y/(λL)). */
export const youngIntensity = (d: number, L: number, lambda: number, y: number) => 4 * Math.cos((Math.PI * d * y) / (lambda * L)) ** 2;

export const youngFringeWidth = (d: number, L: number, lambda: number) => (lambda * L) / d;

// ---------- дифракция ----------

/**
 * Интенсивность от решётки из N щелей шириной b с периодом d, нормированная на 1 в центре:
 * I(θ) = [sin(Nδ/2)/(N sin(δ/2))]² · [sin u / u]², δ = 2π d sinθ/λ, u = π b sinθ/λ.
 */
export function gratingIntensity(N: number, d: number, b: number, lambda: number, sinTheta: number): number {
  const half = (Math.PI * d * sinTheta) / lambda;
  const s = Math.sin(half);
  const multi = Math.abs(s) < 1e-9 ? 1 : (Math.sin(N * half) / (N * s)) ** 2;
  const u = (Math.PI * b * sinTheta) / lambda;
  const single = Math.abs(u) < 1e-9 ? 1 : (Math.sin(u) / u) ** 2;
  return multi * single;
}

/** Наибольший порядок главного максимума: m_max = ⌊d/λ⌋ (sin θ < 1 строго). */
export function gratingMaxOrder(d: number, lambda: number): number {
  const r = d / lambda;
  const m = Math.floor(r);
  return Math.abs(r - m) < 1e-12 ? m - 1 : m;
}

// ---------- поляризация ----------

/**
 * Цепочка поляроидов для естественного света. Каждый поляроид поглощает долю k света,
 * который он пропускает в идеальном случае. Возвращает I/I₀ после каждого поляроида.
 */
export function polaroidChain(anglesDeg: number[], k = 0): number[] {
  const out: number[] = [];
  let I = 1;
  anglesDeg.forEach((a, i) => {
    if (i === 0) I = 0.5 * (1 - k) * I;
    else {
      const d = ((a - anglesDeg[i - 1]) * Math.PI) / 180;
      I = I * (1 - k) * Math.cos(d) ** 2;
    }
    out.push(I);
  });
  return out;
}

/** Угол Брюстера (в градусах) для перехода из среды n1 в n2. */
export const brewsterDeg = (n1: number, n2: number) => (Math.atan(n2 / n1) * 180) / Math.PI;

// ---------- цвет ----------

/** Цвет видимого света по длине волны (нм) — приближённо, для картинки. */
export function wavelengthToRgb(nm: number): [number, number, number] {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm <= 780) { r = 1; }
  let f = 1;
  if (nm < 420) f = 0.3 + (0.7 * (nm - 380)) / 40;
  else if (nm > 700) f = 0.3 + (0.7 * (780 - nm)) / 80;
  return [r * f, g * f, b * f];
}

// ---------- магнитное поле (Тест №3) ----------

/** Скорость после разгона разностью потенциалов: qU = mv²/2. */
export const speedAfterAcceleration = (qm: number, U: number) => Math.sqrt(2 * qm * U);

/** Радиус окружности в поперечном поле: R = mv/(qB). */
export const larmorRadius = (m: number, q: number, v: number, B: number) => (m * v) / (q * B);

/** Период обращения T = 2πm/(qB) = 2π/(B·q/m) — от скорости не зависит. */
export const larmorPeriod = (qm: number, B: number) => (2 * Math.PI) / (B * qm);

/** Удельный заряд по разгону: q/m = v²/(2U). */
export const specificChargeFromSpeed = (v: number, U: number) => (v * v) / (2 * U);

/** Удельный заряд по радиусу дуги после разгона: q/m = 2U/(B²R²). */
export const specificChargeFromRadius = (U: number, B: number, R: number) => (2 * U) / (B * B * R * R);

/** Индукция по моменту импульса L = mvR частицы, ускоренной напряжением U: B = 2mU/L. */
export const bFromMomentum = (m: number, U: number, L: number) => (2 * m * U) / L;

/** Отношение радиусов двух частиц, ускоренных одним U в одном B: R₁/R₂ = √(m₁q₂/(m₂q₁)). */
export const radiusRatio = (m1: number, q1: number, m2: number, q2: number) => Math.sqrt((m1 * q2) / (m2 * q1));

/** Скрещенные поля: прямолинейное движение при v = E/B. */
export const crossedSpeed = (E: number, B: number) => E / B;

/** Удельный заряд по скрещенным полям и разгону: q/m = E²/(2UB²). */
export const specificChargeCrossed = (E: number, U: number, B: number) => (E * E) / (2 * U * B * B);

/** Поле прямого тока: B = μ₀I/(2πr). */
export const wireField = (I: number, r: number) => (MU0 * I) / (2 * Math.PI * r);

/**
 * Проекция суммарного поля двух проводов на ось, перпендикулярную прямой x (провода в x = 0 и x = d).
 * Ток 1 «от нас»; ток 2 «от нас», если opposite = false. Знак: + вверх в плоскости рисунка.
 */
export function twoWiresField(x: number, I1: number, I2: number, d: number, opposite: boolean): number {
  // ток «от нас»: справа от провода поле вниз, слева — вверх (буравчик)
  const one = (I: number, x0: number) => (x === x0 ? NaN : -Math.sign(x - x0) * wireField(I, Math.abs(x - x0)));
  return one(I1, 0) + (opposite ? -1 : 1) * one(I2, d);
}

/** Координата точки B = 0 на прямой (провод 1 в 0, провод 2 в d); null, если такой точки нет. */
export function zeroFieldPoint(I1: number, I2: number, d: number, opposite: boolean): number | null {
  if (!opposite) return (I1 * d) / (I1 + I2); // между: I1/x = I2/(d − x)
  if (I1 === I2) return null; // противоположные равные токи: нуля нет (кроме бесконечности)
  // снаружи: I1/|x| = I2/|x − d|
  return I1 > I2 ? (I1 * d) / (I1 - I2) : -(I1 * d) / (I2 - I1);
}

/** Участок a | b | c | d (b, c — половины промежутка) для точки x. */
export function sectionOf(x: number, d: number): 'a' | 'b' | 'c' | 'd' {
  if (x < 0) return 'a';
  if (x > d) return 'd';
  return x < d / 2 ? 'b' : 'c';
}

/** Ток в проводнике на нитях при нулевом натяжении: IBl = mg. */
export const hangingRodCurrent = (m: number, B: number, l: number, g = G) => (m * g) / (B * l);

/** Направление тока LM (L слева, M справа) для силы Ампера вверх: B от нас → L→M. */
export const hangingRodDirection = (field: 'in' | 'out') => (field === 'in' ? 'L→M' : 'M→L');

/** Сила Лоренца на заряд, летящий параллельно проводу: к проводу или от провода. */
export const lorentzNearWire = (positive: boolean, alongCurrent: boolean) => (positive === alongCurrent ? 'к проводу' : 'от провода');

/** Средняя ЭДС: |ΔΦ|/Δt или L·|ΔI|/Δt. */
export const meanEmf = (dPhi: number, dt: number) => Math.abs(dPhi) / dt;

// ---------- колебания и волны (Тест №4) ----------

/** ω по амплитудам x и a: a_max = ω²x_max. */
export const omegaFromAmplitudes = (xMax: number, aMax: number) => Math.sqrt(aMax / xMax);

/** E_k max = m(Aω)²/2. */
export const maxKinetic = (m: number, A: number, w: number) => (m * (A * w) ** 2) / 2;

/** По уравнению ξ = A sin(ωt − kx): v, λ, ν, T. */
export function waveFromEquation(w: number, k: number) {
  return { v: w / k, lambda: (2 * Math.PI) / k, nu: w / (2 * Math.PI), T: (2 * Math.PI) / w };
}

/** Коэффициенты уравнения волны по периоду и длине волны. */
export const waveCoefficients = (T: number, lambda: number) => ({ w: (2 * Math.PI) / T, k: (2 * Math.PI) / lambda });
