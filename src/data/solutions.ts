/**
 * Решения задач 168–241. Каждая функция считает ответ и строит пошаговое решение
 * из тех же чисел, поэтому текст решения не может разойтись с проверяемым ответом.
 * Строки — обычный текст с формулами KaTeX в $…$ (String.raw, чтобы не экранировать «\»).
 */
import { C, EPS0, G, Z0, safeAcos, safeAsin, safeSqrt, toDeg, toRad } from '../lib/constants';
import { tex } from '../lib/format';
import type { AnswerSpec } from '../lib/types';

const r = String.raw;
const PI = Math.PI;

export interface BookSolution {
  hint: string;
  answers: AnswerSpec[];
  steps: string[];
  /** Ответ пособия расходится с расчётом — показываем предупреждение. */
  disputed?: { bookValue: string; note: string };
  /** В пособии ответа нет. */
  missingBookAnswer?: boolean;
  /** Ответ в общем виде: числового поля нет, только самопроверка. */
  symbolic?: { formula: string };
  /** Справочное замечание (не предупреждение). */
  note?: string;
}

const num = (value: number, unit: string, label?: string): AnswerSpec => ({ value, unit, label });
const angleDeg = (value: number, label?: string): AnswerSpec => ({ value, unit: '°', kind: 'angle', label });
const angleRad = (value: number, label?: string): AnswerSpec => ({ value, unit: 'рад', kind: 'angle', label });

/** Период затухающих колебаний математического маятника (нужен в 196). */
function dampedPendulumDecrement(l: number, tau: number) {
  const beta = 1 / tau;
  const w0 = Math.sqrt(G / l);
  const w = safeSqrt(w0 ** 2 - beta ** 2);
  const T = (2 * PI) / w;
  return { beta, w0, w, T, decrement: beta * T };
}

/** Угол θ₁ из условия θ₂ − θ₁ = Δ при sin θ₂ = 2 sin θ₁ (задача 230). */
function firstMaxAngleFromGap(gapDeg: number): number {
  const g = toRad(gapDeg);
  return Math.atan(Math.sin(g) / (2 - Math.cos(g)));
}

export const SOLUTIONS: Record<number, () => BookSolution> = {
  168: () => {
    const A = 0.05, nu = 2;
    const w = 2 * PI * nu;
    const a = A * w ** 2;
    return {
      hint: r`Ускорение максимально в крайних точках: $a_{max} = A\omega^2$, где $\omega = 2\pi\nu$.`,
      answers: [num(a, 'м/с²')],
      steps: [
        r`$x = A\cos(\omega t+\varphi) \Rightarrow a = \ddot x = -A\omega^2\cos(\omega t+\varphi)$, значит $a_{max} = A\omega^2$.`,
        r`$\omega = 2\pi\nu = 2\pi\cdot 2 = ${tex(w)}$ рад/с.`,
        r`$a_{max} = 0{,}05\cdot ${tex(w)}^2 \approx ${tex(a)}$ м/с².`,
      ],
    };
  },

  169: () => ({
    hint: r`Продифференцируйте: $v = A\omega\cos\omega t$. Приравняйте $\cos\omega t = \tfrac12$ и вспомните, что $\omega = 2\pi/T$.`,
    answers: [num(1 / 6, 'доля T')],
    steps: [
      r`$v = \dot x = A\omega\cos\omega t$, $v_{max} = A\omega$.`,
      r`$v = \tfrac12 v_{max} \Rightarrow \cos\omega t = \tfrac12 \Rightarrow \omega t = \tfrac{\pi}{3}$ (первый раз).`,
      r`$\dfrac{2\pi}{T}t = \dfrac{\pi}{3} \Rightarrow t = \dfrac{T}{6}$. Ответ: $1/6$ периода.`,
    ],
  }),

  170: () => {
    const A = 3, w = PI;
    const T = (2 * PI) / w;
    const v = A / (T / 4);
    return {
      hint: r`За первую четверть периода точка проходит путь от $x=0$ до $x=A$. Средняя скорость — путь, делённый на $T/4$.`,
      answers: [num(v, 'см/с')],
      steps: [
        r`Из закона $x = 3\sin\pi t$: $A = 3$ см, $\omega = \pi$ рад/с, $T = 2\pi/\omega = ${tex(T)}$ с.`,
        r`За $t = T/4 = ${tex(T / 4)}$ с точка смещается из $0$ в $A$, путь $s = A = 3$ см.`,
        r`$\langle v\rangle = \dfrac{A}{T/4} = \dfrac{3}{${tex(T / 4)}} = ${tex(v)}$ см/с.`,
      ],
    };
  },

  171: () => {
    const E = 0.2, A = 0.05;
    const k = (2 * E) / A ** 2;
    return {
      hint: r`Полная энергия пружинного маятника $E = E_{k,max} = E_{p,max} = \dfrac{kA^2}{2}$.`,
      answers: [num(k, 'Н/м')],
      steps: [
        r`В положении равновесия вся энергия кинетическая, в крайней точке — потенциальная: $E_{k,max} = \dfrac{kA^2}{2}$.`,
        r`$k = \dfrac{2E_{k,max}}{A^2} = \dfrac{2\cdot 0{,}2}{0{,}05^2} = ${tex(k)}$ Н/м.`,
      ],
    };
  },

  172: () => {
    const E = 0.032, v = 0.8;
    const m = (2 * E) / v ** 2;
    return {
      hint: r`Закон сохранения энергии: $E_{p,max} = E_{k,max} = \dfrac{m v_{max}^2}{2}$.`,
      answers: [num(m, 'кг')],
      steps: [
        r`$E_{p,max} = \dfrac{m v_{max}^2}{2} \Rightarrow m = \dfrac{2E_{p,max}}{v_{max}^2}$.`,
        r`$m = \dfrac{2\cdot 0{,}032}{0{,}8^2} = ${tex(m)}$ кг.`,
      ],
    };
  },

  173: () => {
    const E = 0.4, W = 5;
    const I = (2 * E) / W ** 2;
    return {
      hint: r`Для вращательного движения $E_{k,max} = \dfrac{I\Omega_{max}^2}{2}$, а по закону сохранения $E_{k,max} = E_{p,max}$.`,
      answers: [num(I, 'кг·м²')],
      steps: [
        r`$E_{p,max} = E_{k,max} = \dfrac{I\Omega_{max}^2}{2}$.`,
        r`$I = \dfrac{2E_{p,max}}{\Omega_{max}^2} = \dfrac{2\cdot 0{,}4}{5^2} = ${tex(I)}$ кг·м².`,
      ],
    };
  },

  174: () => ({
    hint: r`Фаза в момент $t$ равна $\omega t + \varphi$, а $\omega\cdot\tfrac{T}{8} = \tfrac{\pi}{4}$. «В первый раз $x = A/2$» означает, что фаза впервые достигла $\pi/3$.`,
    answers: [angleRad(PI / 12)],
    steps: [
      r`$\omega t = \dfrac{2\pi}{T}\cdot\dfrac{T}{8} = \dfrac{\pi}{4}$.`,
      r`$x = \tfrac{A}{2} \Rightarrow \cos\left(\tfrac{\pi}{4}+\varphi\right) = \tfrac12$. Косинус впервые становится равным $\tfrac12$ при аргументе $\tfrac{\pi}{3}$.`,
      r`$\dfrac{\pi}{4} + \varphi = \dfrac{\pi}{3} \Rightarrow \varphi = \dfrac{\pi}{12}$ (= 15°).`,
    ],
    note: 'В конспекте задачи 174 и 175 перемешаны, и там получено 5π/12 — это неверно. Правильный ответ π/12 совпадает с ответом пособия.',
  }),

  175: () => ({
    hint: r`При $t = T/4$ фаза равна $\tfrac{\pi}{2}+\varphi$. «Впервые отрицательно и $|x| = A/2$» — фаза впервые достигла $\tfrac{2\pi}{3}$.`,
    answers: [angleRad(PI / 6)],
    steps: [
      r`$\omega t = \dfrac{2\pi}{T}\cdot\dfrac{T}{4} = \dfrac{\pi}{2}$.`,
      r`$x = -\tfrac{A}{2} \Rightarrow \cos\left(\tfrac{\pi}{2}+\varphi\right) = -\tfrac12$; впервые это происходит при аргументе $\tfrac{2\pi}{3}$.`,
      r`$\dfrac{\pi}{2} + \varphi = \dfrac{2\pi}{3} \Rightarrow \varphi = \dfrac{\pi}{6}$ (= 30°).`,
    ],
    note: 'В конспекте эта задача смешана со 174-й (ответ 5π/12 там неверен). Правильно: π/6, как в пособии.',
  }),

  176: () => ({
    hint: r`Амплитуда убывает экспоненциально: $A(t) = A_0e^{-\beta t}$. За каждую минуту — в одно и то же число раз.`,
    answers: [num(8, 'раз')],
    steps: [
      r`$\dfrac{A(0)}{A(t)} = e^{\beta t}$. За 1 мин: $e^{\beta\cdot 1} = 2$.`,
      r`За 3 мин: $e^{3\beta} = \left(e^{\beta}\right)^3 = 2^3 = 8$.`,
    ],
  }),

  177: () => {
    const N = 20, nu = 10;
    const t = N / nu;
    const beta = 2 / t;
    return {
      hint: r`$\dfrac{A_0}{A} = e^{\beta t}$, время $N$ колебаний $t = N/\nu$, время релаксации $\tau = 1/\beta$.`,
      answers: [num(1 / beta, 'с')],
      steps: [
        r`Время 20 колебаний: $t = N/\nu = 20/10 = ${tex(t)}$ с.`,
        r`$e^{\beta t} = e^2 \Rightarrow \beta t = 2 \Rightarrow \beta = 2/${tex(t)} = ${tex(beta)}$ с⁻¹.`,
        r`$\tau = 1/\beta = ${tex(1 / beta)}$ с.`,
      ],
    };
  },

  178: () => {
    const nu = 5, lam = 0.1;
    const beta = lam * nu;
    return {
      hint: r`Логарифмический декремент $\lambda = \beta T = \beta/\nu$, время релаксации $\tau = 1/\beta$.`,
      answers: [num(1 / beta, 'с')],
      steps: [
        r`$\lambda = \beta T = \dfrac{\beta}{\nu} \Rightarrow \beta = \lambda\nu = 0{,}1\cdot 5 = ${tex(beta)}$ с⁻¹.`,
        r`$\tau = \dfrac1\beta = \dfrac{1}{\lambda\nu} = ${tex(1 / beta)}$ с.`,
      ],
    };
  },

  179: () => ({
    hint: r`Время, за которое амплитуда убывает в $e$ раз, — это время релаксации $\tau = 1/\beta$.`,
    answers: [num(1 / 0.02, 'с')],
    steps: [r`$A_0e^{-\beta\tau} = A_0/e \Rightarrow \beta\tau = 1 \Rightarrow \tau = \dfrac{1}{0{,}02} = 50$ с.`],
  }),

  180: () => ({
    hint: r`За $N_e$ колебаний амплитуда убывает в $e$ раз: $\lambda N_e = 1$.`,
    answers: [num(1 / 0.04, 'колебаний')],
    steps: [
      r`За одно колебание $\ln\frac{A_n}{A_{n+1}} = \lambda$, за $N$ колебаний — $N\lambda$.`,
      r`$N_e\lambda = 1 \Rightarrow N_e = 1/0{,}04 = 25$.`,
    ],
  }),

  181: () => ({
    hint: r`За $N$ периодов $\ln\dfrac{A_0}{A} = N\lambda$.`,
    answers: [num(1 / 20, '')],
    steps: [r`$\ln e = 1 = N\lambda \Rightarrow \lambda = 1/20 = 0{,}05$.`],
  }),

  182: () => {
    const w = 31.4;
    return {
      hint: r`Установившиеся вынужденные колебания происходят с частотой вынуждающей силы; в законе стоит циклическая частота $\omega$.`,
      answers: [num(w / (2 * PI), 'Гц')],
      steps: [
        r`Сравнивая с $x = A\sin(\omega t + \varphi)$: $\omega = 31{,}4$ рад/с — это частота внешней силы.`,
        r`$\nu = \dfrac{\omega}{2\pi} = \dfrac{31{,}4}{6{,}28} = ${tex(w / (2 * PI))}$ Гц.`,
      ],
    };
  },

  183: () => {
    const m = 5, T = 2, d = 0.5;
    const I = (m * G * d * T ** 2) / (4 * PI ** 2);
    return {
      hint: r`Физический маятник: $T = 2\pi\sqrt{\dfrac{I}{mgd}}$. Выразите $I$.`,
      answers: [num(I, 'кг·м²')],
      steps: [
        r`$T = 2\pi\sqrt{\dfrac{I}{mgd}} \Rightarrow I = \dfrac{mgdT^2}{4\pi^2}$.`,
        r`$I = \dfrac{5\cdot 9{,}8\cdot 0{,}5\cdot 2^2}{4\pi^2} = ${tex(I)}$ кг·м².`,
      ],
    };
  },

  184: () => {
    const l = 0.5, m = 0.5, d = 0.1;
    const I = l * m * d;
    return {
      hint: r`Одинаковая частота ⇒ длина математического маятника равна приведённой длине физического: $l = \dfrac{I}{md}$.`,
      answers: [num(I, 'кг·м²')],
      steps: [
        r`$2\pi\sqrt{\dfrac{l}{g}} = 2\pi\sqrt{\dfrac{I}{mgd}} \Rightarrow l = \dfrac{I}{md}$.`,
        r`$I = lmd = 0{,}5\cdot 0{,}5\cdot 0{,}1 = ${tex(I)}$ кг·м².`,
      ],
    };
  },

  185: () => {
    const T0 = 1, T = 1.1 * T0;
    const w0 = (2 * PI) / T0, w = (2 * PI) / T;
    const beta = Math.sqrt(w0 ** 2 - w ** 2);
    return {
      hint: r`Частота затухающих колебаний $\omega = \sqrt{\omega_0^2 - \beta^2}$. Найдите $\omega_0$ по периоду в воздухе и $\omega$ по периоду в жидкости.`,
      answers: [num(beta, 'с⁻¹')],
      steps: [
        r`$\omega_0 = \dfrac{2\pi}{T_0} = ${tex(w0)}$ рад/с, $\omega = \dfrac{2\pi}{1{,}1T_0} = ${tex(w)}$ рад/с.`,
        r`$\beta = \sqrt{\omega_0^2 - \omega^2} = \dfrac{2\pi}{T_0}\sqrt{1 - \dfrac{1}{1{,}1^2}} = ${tex(beta)}$ с⁻¹.`,
      ],
    };
  },

  186: () => {
    const F = 0.1, dx = 0.01, m = 0.1;
    const k = F / dx;
    const T = 2 * PI * Math.sqrt(m / k);
    return {
      hint: r`Жёсткость по закону Гука $k = F/\Delta x$, затем $T = 2\pi\sqrt{m/k}$.`,
      answers: [num(T, 'с')],
      steps: [
        r`$k = \dfrac{F}{\Delta x} = \dfrac{0{,}1}{0{,}01} = ${tex(k)}$ Н/м.`,
        r`$T = 2\pi\sqrt{\dfrac{m}{k}} = 2\pi\sqrt{\dfrac{0{,}1}{${tex(k)}}} = ${tex(T)}$ с.`,
      ],
    };
  },

  187: () => {
    const T1 = 0.3, T2 = 0.4, M = 0.5;
    const k = (4 * PI ** 2 * M) / (T1 ** 2 + T2 ** 2);
    return {
      hint: r`Из $T = 2\pi\sqrt{m/k}$: $m = \dfrac{kT^2}{4\pi^2}$. Сложите массы двух грузов.`,
      answers: [num(k, 'Н/м')],
      steps: [
        r`$m_1 + m_2 = \dfrac{k}{4\pi^2}(T_1^2 + T_2^2)$.`,
        r`$k = \dfrac{4\pi^2(m_1+m_2)}{T_1^2 + T_2^2} = \dfrac{4\pi^2\cdot 0{,}5}{0{,}09 + 0{,}16} = ${tex(k)}$ Н/м.`,
      ],
    };
  },

  188: () => {
    const l = 0.9;
    // масса стержня m, шарик 2m; всё выражаем через m (сокращается)
    const I = l ** 2 / 3 + 2 * l ** 2; // = 7/3·l² (в единицах m)
    const M = 3;
    const d = (0.5 * l + 2 * l) / 3; // = 5l/6
    const T = 2 * PI * Math.sqrt(I / (M * G * d));
    return {
      hint: r`Система — физический маятник. $I = \tfrac13 ml^2 + 2ml^2$, общая масса $3m$, центр масс на расстоянии $d = \dfrac{m\cdot l/2 + 2m\cdot l}{3m}$ от оси.`,
      answers: [num(T, 'с')],
      steps: [
        r`Момент инерции относительно оси на конце: $I = \dfrac{ml^2}{3} + 2ml^2 = \dfrac73 ml^2$.`,
        r`Центр масс: $d = \dfrac{m\frac l2 + 2ml}{3m} = \dfrac{5l}{6} = ${tex(d)}$ м.`,
        r`$T = 2\pi\sqrt{\dfrac{I}{3mgd}} = 2\pi\sqrt{\dfrac{\frac73 l^2}{3g\cdot\frac{5l}{6}}} = 2\pi\sqrt{\dfrac{14\,l}{15\,g}} = ${tex(T)}$ с.`,
      ],
      disputed: {
        bookValue: '2,5 с',
        note: 'Прямой расчёт (I = 7/3·ml², d = 5l/6, l = 0,9 м) даёт T ≈ 1,84 с. Ответ 2,5 с не получается ни при каком естественном прочтении условия.',
      },
    };
  },

  189: () => {
    const dD = 0.3, ratio = 2;
    // ω = √(g/D) для кольца, подвешенного за точку окружности; ω₁/ω₂ = 2 ⇒ D₂ = 4D₁
    const D1 = dD / (ratio ** 2 - 1);
    const wBig = Math.sqrt(G / D1);
    const wSmall = Math.sqrt(G / (D1 + dD));
    return {
      hint: r`Для кольца, подвешенного за точку окружности, $I = mR^2 + mR^2 = 2mR^2$, $d = R$, откуда $\omega = \sqrt{\dfrac{g}{2R}} = \sqrt{\dfrac{g}{D}}$.`,
      answers: [num(wSmall, 'с⁻¹', 'меньшая ω'), num(wBig, 'с⁻¹', 'большая ω')],
      steps: [
        r`По теореме Штейнера $I = mR^2 + mR^2 = 2mR^2$; $\omega = \sqrt{\dfrac{mgR}{2mR^2}} = \sqrt{\dfrac{g}{D}}$, $D = 2R$.`,
        r`$\dfrac{\omega_1}{\omega_2} = \sqrt{\dfrac{D_2}{D_1}} = 2 \Rightarrow D_2 = 4D_1$; $D_2 - D_1 = 3D_1 = 0{,}3$ м $\Rightarrow D_1 = ${tex(D1)}$ м, $D_2 = ${tex(D1 + dD)}$ м.`,
        r`$\omega_1 = \sqrt{9{,}8/${tex(D1)}} = ${tex(wBig)}$ с⁻¹, $\omega_2 = \sqrt{9{,}8/${tex(D1 + dD)}} = ${tex(wSmall)}$ с⁻¹ (≈ 10 и 5 с⁻¹).`,
      ],
    };
  },

  190: () => ({
    hint: r`При малых $x$: $\cos ax \approx 1 - \dfrac{a^2x^2}{2}$, поэтому $U \approx \dfrac{U_0a^2}{2}x^2$ — как у пружины с $k = U_0a^2$.`,
    answers: [],
    symbolic: { formula: r`T = 2\pi\sqrt{\dfrac{m}{a^2U_0}}` },
    steps: [
      r`Равновесие там, где $U'(x) = U_0a\sin ax = 0$ и $U'' > 0$: $x = 0$.`,
      r`Разложение: $U \approx U_0\cdot\dfrac{a^2x^2}{2} = \dfrac{k_{эфф}x^2}{2}$, $k_{эфф} = U''(0) = U_0a^2$.`,
      r`$T = 2\pi\sqrt{\dfrac{m}{k_{эфф}}} = 2\pi\sqrt{\dfrac{m}{a^2U_0}}$.`,
    ],
  }),

  191: () => {
    const l = 0.8;
    const x = l / Math.sqrt(12);
    const T = 2 * PI * Math.sqrt(l / (Math.sqrt(3) * G));
    return {
      hint: r`$I = \dfrac{ml^2}{12} + mx^2$, где $x$ — расстояние от оси до центра. $T(x) = 2\pi\sqrt{\dfrac{l^2/12 + x^2}{gx}}$ — найдите минимум по $x$.`,
      answers: [num(T, 'с')],
      steps: [
        r`$T = 2\pi\sqrt{\dfrac{l^2/12 + x^2}{gx}}$. Минимизируем $f(x) = \dfrac{l^2}{12x} + x$: $f'(x) = 1 - \dfrac{l^2}{12x^2} = 0$.`,
        r`$x = \dfrac{l}{\sqrt{12}} = ${tex(x)}$ м; тогда $f = 2x = \dfrac{l}{\sqrt3}$.`,
        r`$T_{min} = 2\pi\sqrt{\dfrac{l}{\sqrt3\,g}} = 2\pi\sqrt{\dfrac{0{,}8}{1{,}732\cdot 9{,}8}} = ${tex(T)}$ с.`,
      ],
    };
  },

  192: () => {
    const R = 0.8;
    const x = R / Math.SQRT2;
    const T = 2 * PI * Math.sqrt((Math.SQRT2 * R) / G);
    return {
      hint: r`$I = \dfrac{mR^2}{2} + mx^2$. $T(x) = 2\pi\sqrt{\dfrac{R^2/2 + x^2}{gx}}$ — минимум при $x = R/\sqrt2$.`,
      answers: [num(T, 'с')],
      steps: [
        r`$f(x) = \dfrac{R^2}{2x} + x$, $f'(x) = 1 - \dfrac{R^2}{2x^2} = 0 \Rightarrow x = \dfrac{R}{\sqrt2} = ${tex(x)}$ м.`,
        r`$f_{min} = 2x = \sqrt2R$, $T_{min} = 2\pi\sqrt{\dfrac{\sqrt2R}{g}}$.`,
        r`$T_{min} = 2\pi\sqrt{\dfrac{1{,}414\cdot 0{,}8}{9{,}8}} = ${tex(T)}$ с.`,
      ],
      disputed: {
        bookValue: '1,07 с',
        note: 'Формула пособия 2π√(√2·R/g) верна, но при R = 0,8 м она даёт 2,13 с, а не 1,07 с (ровно вдвое больше — вероятно, арифметическая ошибка в пособии).',
      },
    };
  },

  193: () => ({
    hint: r`За $N$ колебаний $\ln\dfrac{A_0}{A} = N\lambda$.`,
    answers: [num(0.5 / 0.05, 'колебаний')],
    steps: [r`$\ln e^{0{,}5} = 0{,}5 = N\lambda \Rightarrow N = \dfrac{0{,}5}{0{,}05} = 10$.`],
  }),

  194: () => {
    const x0 = 10, v0 = 20, w = 2; // в сантиметрах
    const A = Math.sqrt(x0 ** 2 + (v0 / w) ** 2);
    return {
      hint: r`$x_0 = A\cos\varphi$, $v_0 = -A\omega\sin\varphi$ ⇒ $A = \sqrt{x_0^2 + \dfrac{v_0^2}{\omega^2}}$.`,
      answers: [num(A, 'см')],
      steps: [
        r`$\cos^2\varphi + \sin^2\varphi = 1 \Rightarrow A^2 = x_0^2 + \left(\dfrac{v_0}{\omega}\right)^2$.`,
        r`$v_0/\omega = 0{,}2/2 = 0{,}1$ м = 10 см; $A = \sqrt{10^2 + 10^2} = ${tex(A)}$ см.`,
      ],
    };
  },

  195: () => ({
    hint: r`$v = Ae^{-\beta t}(\omega\cos\omega t - \beta\sin\omega t)$. Условие $v = 0$ даёт $\operatorname{tg}\omega t = \omega/\beta$.`,
    answers: [num(1, '')],
    steps: [
      r`$v = \dot x = Ae^{-\beta t}(\omega\cos\omega t - \beta\sin\omega t) = 0 \Rightarrow \operatorname{tg}\omega t = \dfrac{\omega}{\beta}$.`,
      r`При $t = T/8$: $\omega t = \dfrac{2\pi}{T}\cdot\dfrac{T}{8} = \dfrac{\pi}{4}$, $\operatorname{tg}\dfrac{\pi}{4} = 1$.`,
      r`$\dfrac{\omega}{\beta} = 1$.`,
    ],
  }),

  196: () => {
    const { beta, w0, w, T, decrement } = dampedPendulumDecrement(0.8, 1.25);
    return {
      hint: r`$\beta = 1/\tau$, $\omega_0 = \sqrt{g/l}$, $\omega = \sqrt{\omega_0^2 - \beta^2}$, $\lambda = \beta T = \dfrac{2\pi\beta}{\omega}$.`,
      answers: [num(decrement, '')],
      steps: [
        r`$\beta = \dfrac1\tau = ${tex(beta)}$ с⁻¹, $\omega_0 = \sqrt{\dfrac{9{,}8}{0{,}8}} = ${tex(w0)}$ рад/с.`,
        r`$\omega = \sqrt{\omega_0^2 - \beta^2} = ${tex(w)}$ рад/с, $T = \dfrac{2\pi}{\omega} = ${tex(T)}$ с.`,
        r`$\lambda = \beta T = ${tex(beta)}\cdot ${tex(T)} = ${tex(decrement)}$.`,
      ],
      note: 'Если пренебречь затуханием в периоде (T ≈ 2π√(l/g)), получится 1,44 — тоже в пределах 3 % от ответа пособия 1,46.',
    };
  },

  197: () => ({
    hint: r`Скорость волны $v = \lambda\nu$.`,
    answers: [num(0.5 * 680, 'м/с')],
    steps: [r`$v = \lambda\nu = 0{,}5\cdot 680 = 340$ м/с.`],
  }),

  198: () => {
    const dx = 6, dphi = 0.75 * PI;
    const lam = (2 * PI * dx) / dphi;
    return {
      hint: r`Разность фаз двух точек на луче: $\Delta\varphi = \dfrac{2\pi}{\lambda}\Delta x$.`,
      answers: [num(lam, 'м')],
      steps: [r`$\lambda = \dfrac{2\pi\Delta x}{\Delta\varphi} = \dfrac{2\pi\cdot 6}{0{,}75\pi} = ${tex(lam)}$ м.`],
    };
  },

  199: () => {
    const lam = 4e-7, nu = 5e14;
    const v = lam * nu;
    return {
      hint: r`Скорость света в веществе $v = \lambda\nu$, показатель преломления $n = c/v$.`,
      answers: [num(C / v, '')],
      steps: [
        r`$v = \lambda\nu = 4\cdot10^{-7}\cdot 5\cdot10^{14} = ${tex(v)}$ м/с.`,
        r`$n = \dfrac{c}{v} = \dfrac{3\cdot10^8}{${tex(v)}} = ${tex(C / v)}$.`,
      ],
    };
  },

  200: () => {
    const n = 1.6, lam = 3.75e-7;
    const v = C / n;
    return {
      hint: r`$v = c/n$, частота $\nu = v/\lambda$ (длина волны дана в веществе).`,
      answers: [num(v / lam, 'Гц')],
      steps: [
        r`$v = \dfrac{c}{n} = \dfrac{3\cdot10^8}{1{,}6} = ${tex(v)}$ м/с.`,
        r`$\nu = \dfrac{v}{\lambda} = \dfrac{${tex(v)}}{3{,}75\cdot10^{-7}} = ${tex(v / lam)}$ Гц.`,
      ],
    };
  },

  201: () => {
    const n = Math.sin(toRad(60)) / Math.sin(toRad(30));
    const v = C / n, lam = 300e-9;
    return {
      hint: r`Закон преломления $n = \dfrac{\sin\alpha}{\sin\beta}$, затем $v = c/n$ и $\nu = v/\lambda$.`,
      answers: [num(v / lam, 'Гц')],
      steps: [
        r`$n = \dfrac{\sin 60^\circ}{\sin 30^\circ} = ${tex(n)}$.`,
        r`$v = c/n = ${tex(v)}$ м/с.`,
        r`$\nu = \dfrac{v}{\lambda} = \dfrac{${tex(v)}}{3\cdot10^{-7}} = ${tex(v / lam)}$ Гц.`,
      ],
    };
  },

  202: () => {
    const sinC = 0.55, nu = 5.5e14;
    const n = 1 / sinC;
    const v = C / n;
    return {
      hint: r`Предельный угол: $\sin\alpha_{пр} = 1/n$. Затем $v = c/n$ и $\lambda = v/\nu$.`,
      answers: [num((v / nu) * 1e9, 'нм')],
      steps: [
        r`$n = \dfrac{1}{\sin\alpha_{пр}} = \dfrac{1}{0{,}55} = ${tex(n)}$, $v = \dfrac{c}{n} = c\sin\alpha_{пр} = ${tex(v)}$ м/с.`,
        r`$\lambda = \dfrac{v}{\nu} = \dfrac{${tex(v)}}{5{,}5\cdot10^{14}} = ${tex(v / nu)}$ м $= ${tex((v / nu) * 1e9)}$ нм.`,
      ],
    };
  },

  203: () => {
    const eps = 2.56, lam = 375e-9;
    const n = Math.sqrt(eps);
    const v = C / n;
    return {
      hint: r`Для немагнитного вещества $n = \sqrt{\varepsilon}$. Затем $v = c/n$, $\nu = v/\lambda$.`,
      answers: [num(v / lam, 'Гц')],
      steps: [
        r`$n = \sqrt{2{,}56} = ${tex(n)}$, $v = c/n = ${tex(v)}$ м/с.`,
        r`$\nu = \dfrac{v}{\lambda} = \dfrac{${tex(v)}}{3{,}75\cdot10^{-7}} = ${tex(v / lam)}$ Гц.`,
      ],
    };
  },

  204: () => {
    const E = 30, lam = 100;
    const w = (2 * PI * C) / lam;
    const j = EPS0 * w * E;
    return {
      hint: r`Плотность тока смещения $j_{см} = \varepsilon\varepsilon_0\dfrac{\partial E}{\partial t}$, её амплитуда $\varepsilon\varepsilon_0\omega E_0$; в вакууме $\omega = 2\pi c/\lambda$.`,
      answers: [num(j * 1e3, 'мА/м²')],
      steps: [
        r`$E = E_0\cos(\omega t - kx) \Rightarrow j_{см} = \varepsilon_0\dfrac{\partial E}{\partial t}$, амплитуда $j_0 = \varepsilon_0\omega E_0$.`,
        r`$\omega = \dfrac{2\pi c}{\lambda} = \dfrac{2\pi\cdot3\cdot10^8}{100} = ${tex(w)}$ рад/с.`,
        r`$j_0 = 8{,}85\cdot10^{-12}\cdot ${tex(w)}\cdot 30 = ${tex(j)}$ А/м² $= ${tex(j * 1e3)}$ мА/м².`,
      ],
    };
  },

  205: () => {
    const nu = 3e6, E = 10, j = 5e-3;
    const w = 2 * PI * nu;
    const eps = j / (EPS0 * w * E);
    return {
      hint: r`$j_0 = \varepsilon\varepsilon_0\omega E_0$, $\omega = 2\pi\nu$. Выразите $\varepsilon$.`,
      answers: [num(eps, '')],
      steps: [
        r`$\omega = 2\pi\nu = ${tex(w)}$ рад/с.`,
        r`$\varepsilon = \dfrac{j_0}{\varepsilon_0\omega E_0} = \dfrac{5\cdot10^{-3}}{8{,}85\cdot10^{-12}\cdot ${tex(w)}\cdot 10} = ${tex(eps)}$.`,
      ],
    };
  },

  206: () => {
    const eps = 4.5, j = 5e-3, E = 10;
    const w = j / (eps * EPS0 * E);
    const lam0 = (2 * PI * C) / w;
    return {
      hint: r`Из $j_0 = \varepsilon\varepsilon_0\omega E_0$ найдите $\omega$, затем длина волны в вакууме $\lambda_0 = 2\pi c/\omega$.`,
      answers: [num(lam0, 'м')],
      steps: [
        r`$\omega = \dfrac{j_0}{\varepsilon\varepsilon_0 E_0} = \dfrac{5\cdot10^{-3}}{4{,}5\cdot 8{,}85\cdot10^{-12}\cdot 10} = ${tex(w)}$ рад/с.`,
        r`$\lambda_0 = \dfrac{2\pi c}{\omega} = ${tex(lam0)}$ м.`,
      ],
    };
  },

  207: () => {
    const eps = 4, E = 3;
    const v = C / Math.sqrt(eps);
    const B = E / v;
    return {
      hint: r`В волне $E = vB$, где $v = c/\sqrt{\varepsilon\mu}$ (немагнитное вещество: $\mu = 1$).`,
      answers: [num(B * 1e9, 'нТл')],
      steps: [
        r`$v = \dfrac{c}{\sqrt\varepsilon} = ${tex(v)}$ м/с.`,
        r`$B_0 = \dfrac{E_0}{v} = \dfrac{E_0\sqrt\varepsilon}{c} = \dfrac{3\cdot 2}{3\cdot10^8} = ${tex(B)}$ Тл $= ${tex(B * 1e9)}$ нТл.`,
      ],
    };
  },

  208: () => {
    const H = 4e-3;
    return {
      hint: r`$\sqrt{\varepsilon_0}E = \sqrt{\mu_0}H$, то есть в вакууме $E = Z_0H$, $Z_0 = \sqrt{\mu_0/\varepsilon_0} \approx 377$ Ом.`,
      answers: [num(Z0 * H, 'В/м')],
      steps: [
        r`$\varepsilon_0E^2 = \mu_0H^2 \Rightarrow E_0 = \sqrt{\dfrac{\mu_0}{\varepsilon_0}}H_0 = Z_0H_0$.`,
        r`$E_0 = 377\cdot 4\cdot10^{-3} = ${tex(Z0 * H)}$ В/м.`,
      ],
    };
  },

  209: () => {
    const nu = 3e8, eps = 3, sigma = 0.1;
    const w = 2 * PI * nu;
    const ratio = sigma / (eps * EPS0 * w);
    return {
      hint: r`Ток проводимости $j_{пр} = \sigma E$, ток смещения $j_{см} = \varepsilon\varepsilon_0\omega E$ (амплитуды). Возьмите отношение.`,
      answers: [num(ratio, '')],
      steps: [
        r`$\dfrac{j_{пр}}{j_{см}} = \dfrac{\sigma E_0}{\varepsilon\varepsilon_0\omega E_0} = \dfrac{\sigma}{\varepsilon\varepsilon_0\cdot 2\pi\nu}$.`,
        r`$= \dfrac{0{,}1}{3\cdot 8{,}85\cdot10^{-12}\cdot 2\pi\cdot 3\cdot10^8} = ${tex(ratio)}$.`,
      ],
    };
  },

  210: () => {
    const H = 10.6e-3, E = 2;
    const sqrtEps = (Z0 * H) / E;
    return {
      hint: r`$\sqrt{\varepsilon\varepsilon_0}E = \sqrt{\mu_0}H \Rightarrow \dfrac{E}{H} = \dfrac{Z_0}{\sqrt\varepsilon}$.`,
      answers: [num(sqrtEps ** 2, '')],
      steps: [
        r`$\sqrt\varepsilon = \dfrac{Z_0H_0}{E_0} = \dfrac{377\cdot 10{,}6\cdot10^{-3}}{2} = ${tex(sqrtEps)}$.`,
        r`$\varepsilon = ${tex(sqrtEps)}^2 = ${tex(sqrtEps ** 2)}$.`,
      ],
    };
  },

  211: () => {
    const H = 13e-3;
    const S = (Z0 * H ** 2) / 2;
    return {
      hint: r`$S = EH$, в вакууме $E = Z_0H$, среднее $\langle\cos^2\rangle = \tfrac12$: $\langle S\rangle = \dfrac{Z_0H_0^2}{2}$.`,
      answers: [num(S * 1e3, 'мВт/м²')],
      steps: [
        r`$S = EH = Z_0H_0^2\cos^2(\omega t - kx)$, $\langle S\rangle = \dfrac{Z_0H_0^2}{2}$.`,
        r`$\langle S\rangle = \dfrac{377\cdot(13\cdot10^{-3})^2}{2} = ${tex(S)}$ Вт/м² $= ${tex(S * 1e3)}$ мВт/м².`,
      ],
    };
  },

  212: () => {
    const H = 13e-3, area = 100e-4, t = 3600;
    const S = (Z0 * H ** 2) / 2;
    const W = S * area * t;
    return {
      hint: r`Энергия через площадку $W = \langle S\rangle\cdot S_{пл}\cdot t$, $\langle S\rangle = Z_0H_0^2/2$.`,
      answers: [num(W, 'Дж')],
      steps: [
        r`$\langle S\rangle = \dfrac{Z_0H_0^2}{2} = ${tex(S)}$ Вт/м².`,
        r`$W = \langle S\rangle S_{пл}t = ${tex(S)}\cdot 10^{-2}\cdot 3600 = ${tex(W)}$ Дж.`,
      ],
    };
  },

  213: () => {
    const I = 0.2e-3;
    const H = Math.sqrt((2 * I) / Z0);
    return {
      hint: r`$I = \langle S\rangle = \dfrac{Z_0H_0^2}{2} \Rightarrow H_0 = \sqrt{\dfrac{2I}{Z_0}}$.`,
      answers: [num(H * 1e3, 'мА/м')],
      steps: [r`$H_0 = \sqrt{\dfrac{2\cdot 0{,}2\cdot10^{-3}}{377}} = ${tex(H)}$ А/м $= ${tex(H * 1e3)}$ мА/м.`],
    };
  },

  214: () => {
    const P = 240, R = 15;
    const I = P / (4 * PI * R ** 2);
    const E = Math.sqrt(2 * Z0 * I);
    return {
      hint: r`Мощность распределяется по сфере: $I = \dfrac{P}{4\pi r^2}$. В вакууме $I = \dfrac{E_0^2}{2Z_0}$.`,
      answers: [num(E, 'В/м')],
      steps: [
        r`$I = \dfrac{P}{4\pi r^2} = \dfrac{240}{4\pi\cdot 15^2} = ${tex(I)}$ Вт/м².`,
        r`$I = \dfrac{E_0H_0}{2} = \dfrac{E_0^2}{2Z_0} \Rightarrow E_0 = \sqrt{2Z_0I} = \sqrt{2\cdot 377\cdot ${tex(I)}} = ${tex(E)}$ В/м.`,
      ],
    };
  },

  215: () => {
    const d = 2e-3, L = 5, m = 4, x = 6e-3;
    const lam = (x * d) / (m * L);
    return {
      hint: r`Координата $m$-го максимума в опыте Юнга: $x_m = \dfrac{mL\lambda}{d}$.`,
      answers: [num(lam * 1e9, 'нм')],
      steps: [
        r`$x_m = \dfrac{mL\lambda}{d} \Rightarrow \lambda = \dfrac{x_md}{mL}$.`,
        r`$\lambda = \dfrac{6\cdot10^{-3}\cdot 2\cdot10^{-3}}{4\cdot 5} = ${tex(lam)}$ м $= ${tex(lam * 1e9)}$ нм.`,
      ],
    };
  },

  216: () => {
    const lam = 0.6, n = 1.33;
    const h = lam / (2 * (n - 1));
    return {
      hint: r`Плёнка добавляет оптическую разность хода $(n-1)h$. Картина «поменялась на противоположную» — максимумы стали минимумами: добавка равна $\lambda/2$.`,
      answers: [num(h, 'мкм')],
      steps: [
        r`Пластинка толщины $h$ вместо такого же слоя воздуха меняет оптический путь на $\Delta = (n-1)h$.`,
        r`Максимумы на месте минимумов: $\Delta = (2k+1)\dfrac{\lambda}{2}$; минимальная толщина при $k=0$.`,
        r`$h_{min} = \dfrac{\lambda}{2(n-1)} = \dfrac{0{,}6}{2\cdot 0{,}33} = ${tex(h)}$ мкм.`,
      ],
      missingBookAnswer: true,
    };
  },

  217: () => {
    const n = 1.5;
    return {
      hint: r`Пластинка в воздухе: $\Delta = 2dn - \dfrac{\lambda}{2}$ (потеря полуволны на верхней грани). Минимум: $2dn = m\lambda$. Наибольшее $\lambda/d$ — при наименьшем $m$.`,
      answers: [num(2 * n, '')],
      steps: [
        r`Условие минимума в отражённом свете: $2dn - \dfrac\lambda2 = (2m+1)\dfrac\lambda2 \Rightarrow 2dn = (m+1)\lambda$.`,
        r`$\dfrac{\lambda}{d} = \dfrac{2n}{m+1}$ максимально при $m = 0$: $\dfrac{\lambda}{d} = 2n = ${tex(2 * n)}$.`,
      ],
    };
  },

  218: () => {
    const n = 1.3, lam = 520;
    const d = lam / (4 * n);
    return {
      hint: r`Плёнка в воздухе, нормальное падение: $\Delta = 2dn - \dfrac\lambda2$. Максимум: $\Delta = m\lambda$; минимальная толщина при $m = 0$: $2dn = \lambda/2$.`,
      answers: [num(d, 'нм')],
      steps: [
        r`$2dn - \dfrac\lambda2 = m\lambda \Rightarrow d = \dfrac{(2m+1)\lambda}{4n}$.`,
        r`$d_{min} = \dfrac{\lambda}{4n} = \dfrac{520}{4\cdot 1{,}3} = ${tex(d)}$ нм.`,
      ],
    };
  },

  219: () => {
    const n = 1.4, i = toRad(30), l1 = 0.72, l2 = 0.45;
    const root = Math.sqrt(n ** 2 - Math.sin(i) ** 2);
    // максимум для λ₁: 2d·root = (k+½)λ₁; минимум для λ₂: 2d·root = mλ₂
    let best = { k: -1, m: -1, d: Infinity };
    for (let k = 0; k < 20 && best.k < 0; k++) {
      const path = (k + 0.5) * l1;
      const m = path / l2;
      if (Math.abs(m - Math.round(m)) < 1e-9 && Math.round(m) >= 1) best = { k, m: Math.round(m), d: path / (2 * root) };
    }
    return {
      hint: r`Плёнка в воздухе: $\Delta = 2d\sqrt{n^2 - \sin^2 i} - \dfrac\lambda2$. Для $\lambda_1$ — максимум, для $\lambda_2$ — минимум; найдите наименьшую общую толщину.`,
      answers: [num(best.d, 'мкм')],
      steps: [
        r`$\sqrt{n^2 - \sin^2 30^\circ} = \sqrt{1{,}96 - 0{,}25} = ${tex(root, 4)}$.`,
        r`Максимум для $\lambda_1$: $2d\sqrt{\dots} = \left(k + \tfrac12\right)\lambda_1$; минимум для $\lambda_2$: $2d\sqrt{\dots} = m\lambda_2$.`,
        r`$(2k+1)\cdot 0{,}36 = 0{,}45m \Rightarrow 4(2k+1) = 5m$. Наименьшее решение: $k = ${best.k}$, $m = ${best.m}$.`,
        r`$d = \dfrac{m\lambda_2}{2\sqrt{n^2-\sin^2 i}} = \dfrac{${best.m}\cdot 0{,}45}{2\cdot ${tex(root, 4)}} = ${tex(best.d)}$ мкм.`,
      ],
    };
  },

  220: () => {
    const r12 = 2.4e-3, m = 12, lam = 600e-9;
    const R = r12 ** 2 / (m * lam);
    return {
      hint: r`Радиус $m$-го тёмного кольца в отражённом свете $r_m = \sqrt{mR\lambda}$.`,
      answers: [num(R * 100, 'см')],
      steps: [
        r`Толщина зазора $h = r^2/(2R)$, $\Delta = 2h + \lambda/2$; минимум при $2h = m\lambda \Rightarrow r_m^2 = mR\lambda$.`,
        r`$R = \dfrac{r_m^2}{m\lambda} = \dfrac{(2{,}4\cdot10^{-3})^2}{12\cdot 6\cdot10^{-7}} = ${tex(R)}$ м $= ${tex(R * 100)}$ см.`,
      ],
    };
  },

  221: () => {
    const d21 = 1;
    const k = d21 / (Math.SQRT2 - 1); // √(Rλ) в мм
    const d109 = k * (Math.sqrt(10) - 3);
    return {
      hint: r`$r_m = \sqrt{mR\lambda}$, поэтому $r_2 - r_1 = \sqrt{R\lambda}(\sqrt2 - 1)$ и $r_{10} - r_9 = \sqrt{R\lambda}(\sqrt{10} - 3)$.`,
      answers: [num(d109, 'мм')],
      steps: [
        r`$\sqrt{R\lambda} = \dfrac{1\ \text{мм}}{\sqrt2 - 1} = ${tex(k)}$ мм.`,
        r`$r_{10} - r_9 = \sqrt{R\lambda}(\sqrt{10} - 3) = ${tex(k)}\cdot ${tex(Math.sqrt(10) - 3)} = ${tex(d109)}$ мм.`,
      ],
    };
  },

  222: () => {
    const ratio = 4.8;
    const mMax = Math.floor(ratio);
    return {
      hint: r`$d\sin\theta = m\lambda$, $\sin\theta \le 1 \Rightarrow m \le d/\lambda$. Учтите максимумы по обе стороны и центральный.`,
      answers: [num(2 * mMax + 1, '')],
      steps: [
        r`$m_{max} = \left\lfloor\dfrac{d}{\lambda}\right\rfloor = \lfloor 4{,}8\rfloor = ${mMax}$.`,
        r`Всего $N = 2m_{max} + 1 = ${2 * mMax + 1}$ (центральный и по ${mMax} с каждой стороны).`,
      ],
    };
  },

  223: () => {
    const d = 1e-3 / 200, lam = 0.6e-6;
    return {
      hint: r`Период $d = 1/N_0$, $m_{max} = \lfloor d/\lambda\rfloor$.`,
      answers: [num(Math.floor(d / lam), '')],
      steps: [
        r`$d = \dfrac{1\ \text{мм}}{200} = 5$ мкм.`,
        r`$\dfrac{d}{\lambda} = \dfrac{5}{0{,}6} = ${tex(d / lam)}$, $m_{max} = ${Math.floor(d / lam)}$.`,
      ],
    };
  },

  224: () => {
    const ratio = 4.62;
    const m = Math.floor(ratio);
    const th = toDeg(safeAsin(m / ratio));
    return {
      hint: r`Наибольший порядок $m = \lfloor d/\lambda\rfloor$, затем $\sin\theta = m\lambda/d$.`,
      answers: [angleDeg(th)],
      steps: [
        r`$m_{max} = \lfloor 4{,}62\rfloor = ${m}$.`,
        r`$\sin\theta = \dfrac{m\lambda}{d} = \dfrac{${m}}{4{,}62} = ${tex(m / ratio)}$, $\theta = ${tex(th)}^\circ$.`,
      ],
    };
  },

  225: () => {
    const th = toDeg(safeAsin(3 / 6));
    return {
      hint: r`$\sin\theta_3 = 3\lambda/d$; симметричные максимумы лежат по разные стороны, угол между ними $2\theta_3$.`,
      answers: [angleDeg(2 * th)],
      steps: [r`$\sin\theta_3 = \dfrac{3}{6} = 0{,}5$, $\theta_3 = ${tex(th)}^\circ$; угол между максимумами $2\theta_3 = ${tex(2 * th)}^\circ$.`],
    };
  },

  226: () => {
    const lam = 625e-9, m = 2;
    const d = (m * lam) / Math.sin(toRad(30));
    const N = 1e-2 / d;
    return {
      hint: r`$d\sin\theta = m\lambda$ даёт период $d$; число щелей на 1 см $N = 1\ \text{см}/d$.`,
      answers: [num(N, 'щелей/см')],
      steps: [
        r`$d = \dfrac{m\lambda}{\sin\theta} = \dfrac{2\cdot 625\cdot10^{-9}}{0{,}5} = ${tex(d)}$ м.`,
        r`$N = \dfrac{10^{-2}}{${tex(d)}} = ${tex(N)}$.`,
      ],
    };
  },

  227: () => {
    const s3 = 1.5 * Math.sin(toRad(30));
    const th = toDeg(safeAsin(s3));
    return {
      hint: r`$\dfrac{\sin\theta_3}{\sin\theta_2} = \dfrac32$ — период и длина волны сокращаются.`,
      answers: [angleDeg(th)],
      steps: [r`$\sin\theta_3 = \dfrac32\sin 30^\circ = ${tex(s3)}$, $\theta_3 = ${tex(th)}^\circ$.`],
    };
  },

  228: () => {
    const l1 = Math.sin(toRad(45)) / 2;
    const l2 = Math.sin(toRad(60)) / 3;
    return {
      hint: r`Для одной решётки $\lambda = \dfrac{d\sin\theta}{m}$; в отношении $d$ сокращается.`,
      answers: [num(l1 / l2, '')],
      steps: [
        r`$\dfrac{\lambda_1}{\lambda_2} = \dfrac{\sin 45^\circ/2}{\sin 60^\circ/3} = \dfrac{${tex(l1)}}{${tex(l2)}} = ${tex(l1 / l2)}$.`,
      ],
    };
  },

  229: () => ({
    hint: r`Совпадение направлений: $d\sin\theta = 2\lambda = 3\lambda_ф$.`,
    answers: [num((3 * 400) / 2, 'нм')],
    steps: [r`$2\lambda = 3\cdot 400$ нм $\Rightarrow \lambda = 600$ нм.`],
  }),

  230: () => {
    const th1 = firstMaxAngleFromGap(15);
    const s = Math.sin(th1); // = λ/d
    const ratio = 1 / s;
    const m = Math.floor(ratio);
    const thMax = toDeg(safeAsin(m * s));
    return {
      hint: r`$\sin\theta_2 = 2\sin\theta_1$ и $\theta_2 = \theta_1 + 15^\circ$. Решите относительно $\theta_1$, найдите $d/\lambda$, затем наибольший порядок.`,
      answers: [angleDeg(thMax)],
      steps: [
        r`$\sin(\theta_1 + 15^\circ) = 2\sin\theta_1 \Rightarrow \operatorname{tg}\theta_1 = \dfrac{\sin 15^\circ}{2 - \cos 15^\circ} = ${tex(Math.tan(th1))}$, $\theta_1 = ${tex(toDeg(th1))}^\circ$.`,
        r`$\dfrac{\lambda}{d} = \sin\theta_1 = ${tex(s)}$, $\dfrac{d}{\lambda} = ${tex(ratio)}$, $m_{max} = ${m}$.`,
        r`$\sin\theta_{max} = ${m}\cdot ${tex(s)} = ${tex(m * s)}$, $\theta_{max} = ${tex(thMax)}^\circ$.`,
      ],
      disputed: {
        bookValue: '65,7°',
        note: `Расчёт даёт θ₁ ≈ 14,0°, d/λ ≈ 4,12, m_max = 4 и угол ≈ ${tex(thMax).replace('{,}', ',')}°. Ответ 65,7° не получается при условии «угол между первым и вторым максимумами 15°».`,
      },
    };
  },

  231: () => {
    const n = 1 / Math.sin(toRad(45));
    return {
      hint: r`Предельный угол: $\sin\alpha_{пр} = 1/n$. Закон Брюстера: $\operatorname{tg}\theta_Б = n$.`,
      answers: [num(n, '')],
      steps: [r`$n = \dfrac{1}{\sin 45^\circ} = \sqrt2$, $\operatorname{tg}\theta_Б = n = ${tex(n)}$.`],
    };
  },

  232: () => {
    const th = toDeg(Math.atan(Math.sqrt(3)));
    return {
      hint: r`$n = \sqrt\varepsilon$, $\operatorname{tg}\theta_Б = n$.`,
      answers: [angleDeg(th)],
      steps: [r`$\operatorname{tg}\theta_Б = \sqrt3 \Rightarrow \theta_Б = ${tex(th)}^\circ$.`],
    };
  },

  233: () => {
    const t = Math.tan(toRad(66));
    return {
      hint: r`$\operatorname{tg}\theta_Б = n = \sqrt\varepsilon \Rightarrow \varepsilon = \operatorname{tg}^2\theta_Б$.`,
      answers: [num(t ** 2, '')],
      steps: [r`$\varepsilon = \operatorname{tg}^2 66^\circ = ${tex(t, 4)}^2 = ${tex(t ** 2)}$.`],
      disputed: {
        bookValue: '≈ 4',
        note: 'tg 66° ≈ 2,246, поэтому ε = tg²66° ≈ 5,0. Значение ε = 4 соответствует углу ≈ 63,4°.',
      },
    };
  },

  234: () => {
    const s = 0.865;
    const t = s / Math.sqrt(1 - s ** 2);
    return {
      hint: r`$\varepsilon = \operatorname{tg}^2\theta_Б = \dfrac{\sin^2\theta_Б}{1 - \sin^2\theta_Б}$.`,
      answers: [num(t ** 2, '')],
      steps: [r`$\varepsilon = \dfrac{0{,}865^2}{1 - 0{,}865^2} = \dfrac{${tex(s ** 2, 4)}}{${tex(1 - s ** 2, 4)}} = ${tex(t ** 2)}$.`],
    };
  },

  235: () => {
    const th = toDeg(Math.atan(Math.sqrt(3)));
    return {
      hint: r`Угол Брюстера отсчитывается от нормали (вертикали), а высота Солнца — от горизонта: $h = 90^\circ - \theta_Б$.`,
      answers: [angleDeg(90 - th)],
      steps: [
        r`$\operatorname{tg}\theta_Б = \sqrt3 \Rightarrow \theta_Б = ${tex(th)}^\circ$ (от вертикали).`,
        r`Высота Солнца над горизонтом $h = 90^\circ - \theta_Б = ${tex(90 - th)}^\circ$.`,
      ],
    };
  },

  236: () => {
    const k = 0.2;
    const ratio = 2 / (1 - k);
    return {
      hint: r`Идеальный поляроид пропускает половину естественного света, несовершенный — ещё $(1-k)$ от этого: $I = \tfrac12I_0(1-k)$.`,
      answers: [num(ratio, 'раз')],
      steps: [r`$I = \tfrac12I_0(1-k) = ${tex(0.5 * (1 - k))}I_0$; $\dfrac{I_0}{I} = \dfrac{2}{1-k} = ${tex(ratio)}$.`],
    };
  },

  237: () => {
    const cos2 = 2 / 8;
    const a = toDeg(safeAcos(Math.sqrt(cos2)));
    return {
      hint: r`Первый поляроид: $I_1 = I_0/2$. Второй — закон Малюса: $I_2 = I_1\cos^2\alpha$.`,
      answers: [angleDeg(a)],
      steps: [r`$\dfrac{I_0}{2}\cos^2\alpha = \dfrac{I_0}{8} \Rightarrow \cos^2\alpha = \tfrac14$, $\alpha = ${tex(a)}^\circ$.`],
    };
  },

  238: () => {
    const c2 = Math.cos(toRad(30)) ** 2;
    const out = 0.5 * c2 * c2;
    return {
      hint: r`$I = \dfrac{I_0}{2}\cos^2\alpha_1\cos^2\alpha_2$ — закон Малюса для каждой пары соседних поляроидов.`,
      answers: [num(1 / out, 'раз')],
      steps: [
        r`$I = \dfrac{I_0}{2}\cos^2 30^\circ\cdot\cos^2 30^\circ = \dfrac{I_0}{2}\cdot\left(\tfrac34\right)^2 = ${tex(out, 4)}I_0$.`,
        r`$\dfrac{I_0}{I} = ${tex(1 / out)}$.`,
      ],
    };
  },

  239: () => {
    const k = 0.2, ratio = 12.5;
    const cos2 = 2 / ((1 - k) ** 2 * ratio);
    const a = toDeg(safeAcos(Math.sqrt(cos2)));
    return {
      hint: r`$I = \dfrac{I_0}{2}(1-k)^2\cos^2\alpha$ — каждый поляроид поглощает долю $k$.`,
      answers: [angleDeg(a)],
      steps: [
        r`$\dfrac{I_0}{12{,}5} = \dfrac{I_0}{2}\cdot 0{,}8^2\cos^2\alpha \Rightarrow \cos^2\alpha = \dfrac{2}{0{,}64\cdot 12{,}5} = ${tex(cos2)}$.`,
        r`$\alpha = ${tex(a)}^\circ$.`,
      ],
    };
  },

  240: () => {
    const one = 0.4;
    const transmit = one / 0.5; // 1 − k
    const cos2 = 0.08 / (one * transmit);
    const a = toDeg(safeAcos(Math.sqrt(cos2)));
    return {
      hint: r`Один поляроид: $0{,}4 = \tfrac12(1-k)$ ⇒ $1-k = 0{,}8$. Два: $I = 0{,}4I_0\cdot(1-k)\cos^2\alpha$.`,
      answers: [angleDeg(a)],
      steps: [
        r`$\tfrac12(1-k) = 0{,}4 \Rightarrow 1 - k = ${tex(transmit)}$.`,
        r`$0{,}08 = 0{,}4\cdot ${tex(transmit)}\cos^2\alpha \Rightarrow \cos^2\alpha = ${tex(cos2)}$, $\alpha = ${tex(a)}^\circ$.`,
      ],
    };
  },

  241: () => {
    const one = 0.4;
    const transmit = one / 0.5;
    const c2 = Math.cos(toRad(30)) ** 2;
    const out = one * (transmit * c2) ** 3;
    return {
      hint: r`Первый поляроид пропускает $0{,}4$ естественного света; каждый следующий — $(1-k)\cos^2 30^\circ$, где $1-k = 0{,}8$.`,
      answers: [num(1 / out, 'раз')],
      steps: [
        r`$1 - k = 0{,}4/0{,}5 = ${tex(transmit)}$.`,
        r`$I = 0{,}4I_0\cdot\left[(1-k)\cos^2 30^\circ\right]^3 = 0{,}4\cdot(0{,}8\cdot 0{,}75)^3 I_0 = ${tex(out, 4)}I_0$.`,
        r`$\dfrac{I_0}{I} = ${tex(1 / out)}$.`,
      ],
    };
  },
};

/** Номера задач, где ответ пособия расходится с расчётом или отсутствует. */
export const DISPUTED_NUMBERS = Object.entries(SOLUTIONS)
  .filter(([, solve]) => {
    const s = solve();
    return s.disputed || s.missingBookAnswer;
  })
  .map(([n]) => Number(n));
