/** Шаблоны: гармонические колебания (тема 1), маятники (2), затухание (3). */
import { G, safeSqrt } from '../../lib/constants';
import { tex, txt } from '../../lib/format';
import { type GeneratorTemplate, PI, angleRad, num, r, retry, signedNum } from './common';

/** Начальные фазы с «красивой» записью. */
const NICE_PHASES: { value: number; tex: string }[] = [
  { value: 0, tex: '0' },
  { value: PI / 6, tex: r`\pi/6` },
  { value: PI / 4, tex: r`\pi/4` },
  { value: PI / 3, tex: r`\pi/3` },
  { value: PI / 2, tex: r`\pi/2` },
];

export const OSCILLATION_TEMPLATES: GeneratorTemplate[] = [
  // ───────────── Тема 1. Гармонические колебания ─────────────
  {
    id: 'osc-amax',
    topic: 1,
    title: 'Максимальное ускорение $a_{max} = A\\omega^2$',
    make(rng) {
      const A = rng.int(2, 12); // см
      const nu = rng.step(0.5, 5, 0.5);
      const w = 2 * PI * nu;
      const a = (A / 100) * w ** 2;
      return {
        text: `Материальная точка совершает гармонические колебания с амплитудой ${A} см и частотой ${txt(nu)} Гц. Найдите максимальное ускорение точки.`,
        answers: [num(a, 'м/с²')],
        hint: r`$a_{max} = A\omega^2$, $\omega = 2\pi\nu$. Не забудьте перевести сантиметры в метры.`,
        steps: [
          r`$\omega = 2\pi\nu = 2\pi\cdot ${tex(nu)} = ${tex(w)}$ рад/с.`,
          r`$a_{max} = A\omega^2 = ${tex(A / 100)}\cdot ${tex(w)}^2 = ${tex(a)}$ м/с².`,
        ],
      };
    },
  },
  {
    id: 'osc-vavg-quarter',
    topic: 1,
    title: 'Средняя скорость за первую четверть периода',
    make(rng) {
      const A = rng.int(2, 10);
      const k = rng.pick([0.5, 1, 2, 4]);
      const wTex = k === 1 ? r`\pi` : k === 0.5 ? r`\frac{\pi}{2}` : `${k}\\pi`;
      const T = 2 / k;
      const v = A / (T / 4);
      return {
        text: r`Координата точки меняется по закону $x = ${A}\sin(${wTex}\,t)$ (см). Найдите среднюю скорость точки за первую четверть периода.`,
        answers: [num(v, 'см/с')],
        hint: r`За $T/4$ точка проходит путь от $0$ до $A$: $\langle v\rangle = \dfrac{A}{T/4}$.`,
        steps: [
          r`$\omega = ${wTex}$ рад/с, $T = \dfrac{2\pi}{\omega} = ${tex(T)}$ с.`,
          r`$\langle v\rangle = \dfrac{A}{T/4} = \dfrac{${A}}{${tex(T / 4)}} = ${tex(v)}$ см/с.`,
        ],
      };
    },
  },
  {
    id: 'osc-k-from-energy',
    topic: 1,
    title: 'Жёсткость $k$ по $E_{k,max}$ и $A$',
    make(rng) {
      const E = rng.step(0.05, 1, 0.05);
      const A = rng.int(2, 10);
      const k = (2 * E) / (A / 100) ** 2;
      return {
        text: `Тело на горизонтальной пружине совершает гармонические колебания с амплитудой ${A} см. Максимальная кинетическая энергия тела ${txt(E)} Дж. Найдите жёсткость пружины.`,
        answers: [num(k, 'Н/м')],
        hint: r`$E_{k,max} = E_{p,max} = \dfrac{kA^2}{2}$.`,
        steps: [r`$k = \dfrac{2E_{k,max}}{A^2} = \dfrac{2\cdot ${tex(E)}}{${tex(A / 100)}^2} = ${tex(k)}$ Н/м.`],
      };
    },
  },
  {
    id: 'osc-m-from-energy',
    topic: 1,
    title: 'Масса по $E_{p,max}$ и $v_{max}$',
    make(rng) {
      const E = rng.int(5, 100); // мДж
      const v = rng.step(0.2, 2, 0.1);
      const m = (2 * E * 1e-3) / v ** 2;
      return {
        text: `Груз на пружине колеблется на гладкой горизонтальной поверхности. Максимальная потенциальная энергия пружины ${E} мДж, максимальная скорость груза ${txt(v)} м/с. Найдите массу груза.`,
        answers: [num(m, 'кг')],
        hint: r`$E_{p,max} = E_{k,max} = \dfrac{mv_{max}^2}{2}$.`,
        steps: [r`$m = \dfrac{2E_{p,max}}{v_{max}^2} = \dfrac{2\cdot ${tex(E * 1e-3)}}{${tex(v)}^2} = ${tex(m)}$ кг.`],
      };
    },
  },
  {
    id: 'osc-I-from-energy',
    topic: 1,
    title: 'Момент инерции по $E_{max}$ и $\\Omega_{max}$',
    make(rng) {
      const E = rng.step(0.1, 2, 0.1);
      const W = rng.int(2, 10);
      const I = (2 * E) / W ** 2;
      return {
        text: `Физический маятник совершает малые колебания. Его максимальная потенциальная энергия ${txt(E)} Дж, максимальная угловая скорость ${W} рад/с. Найдите момент инерции маятника.`,
        answers: [num(I, 'кг·м²')],
        hint: r`$E_{p,max} = E_{k,max} = \dfrac{I\Omega_{max}^2}{2}$.`,
        steps: [r`$I = \dfrac{2E}{\Omega_{max}^2} = \dfrac{2\cdot ${tex(E)}}{${W}^2} = ${tex(I)}$ кг·м².`],
      };
    },
  },
  {
    id: 'osc-initial-phase',
    topic: 1,
    title: 'Начальная фаза по $x(t)$ в момент $T/8$ или $T/4$',
    make(rng) {
      // ψ — фаза, при которой x/A впервые принимает заданное значение (косинус убывает на [0, π])
      const variants = [
        { t: 8, ratio: '+A/2', words: 'смещение в первый раз равно половине амплитуды', psi: PI / 3, psiTex: r`\frac{\pi}{3}`, cosTex: r`\frac12` },
        { t: 8, ratio: '0', words: 'точка в первый раз проходит положение равновесия', psi: PI / 2, psiTex: r`\frac{\pi}{2}`, cosTex: '0' },
        { t: 8, ratio: '−A/2', words: 'смещение в первый раз отрицательно и по модулю равно половине амплитуды', psi: (2 * PI) / 3, psiTex: r`\frac{2\pi}{3}`, cosTex: r`-\frac12` },
        { t: 8, ratio: '−A√2/2', words: r`смещение в первый раз равно $-A\sqrt2/2$`, psi: (3 * PI) / 4, psiTex: r`\frac{3\pi}{4}`, cosTex: r`-\frac{\sqrt2}{2}` },
        { t: 4, ratio: '−A/2', words: 'смещение в первый раз отрицательно и по модулю равно половине амплитуды', psi: (2 * PI) / 3, psiTex: r`\frac{2\pi}{3}`, cosTex: r`-\frac12` },
        { t: 4, ratio: '−A√2/2', words: r`смещение в первый раз равно $-A\sqrt2/2$`, psi: (3 * PI) / 4, psiTex: r`\frac{3\pi}{4}`, cosTex: r`-\frac{\sqrt2}{2}` },
        { t: 4, ratio: '−A√3/2', words: r`смещение в первый раз равно $-A\sqrt3/2$`, psi: (5 * PI) / 6, psiTex: r`\frac{5\pi}{6}`, cosTex: r`-\frac{\sqrt3}{2}` },
      ];
      const v = rng.pick(variants);
      const wt = (2 * PI) / v.t;
      const phi = v.psi - wt;
      const wtTex = v.t === 8 ? r`\frac{\pi}{4}` : r`\frac{\pi}{2}`;
      return {
        text: r`Колебания совершаются по закону $x = A\cos(\omega t + \varphi)$. В момент времени $t = T/${v.t}$ ${v.words}. Найдите начальную фазу $\varphi$ (в радианах или градусах).`,
        answers: [angleRad(phi)],
        hint: r`Фаза в момент $t$: $\omega t + \varphi$, где $\omega\cdot\frac{T}{${v.t}} = ${wtTex}$. Найдите наименьший аргумент, при котором косинус принимает нужное значение.`,
        steps: [
          r`$\omega t = \dfrac{2\pi}{T}\cdot\dfrac{T}{${v.t}} = ${wtTex}$.`,
          r`$\cos\left(${wtTex} + \varphi\right) = ${v.cosTex}$; впервые это происходит при аргументе $${v.psiTex}$.`,
          r`$\varphi = ${v.psiTex} - ${wtTex} = ${tex(phi)}$ рад $= ${tex((phi * 180) / PI)}^\circ$.`,
        ],
      };
    },
  },
  {
    id: 'osc-amplitude-initial',
    topic: 1,
    title: 'Амплитуда по $x_0$, $v_0$ и $\\omega_0$',
    make(rng) {
      const x0 = rng.int(2, 20); // см
      const v0 = rng.step(0.05, 1, 0.05); // м/с
      const w = rng.int(1, 10);
      const A = Math.sqrt(x0 ** 2 + ((v0 * 100) / w) ** 2);
      return {
        text: r`Точка колеблется по закону $x = A\cos(\omega_0t + \varphi)$ с круговой частотой ${w} с⁻¹. Начальное смещение ${x0} см, начальная скорость ${txt(v0)} м/с. Найдите амплитуду.`,
        answers: [num(A, 'см')],
        hint: r`$A = \sqrt{x_0^2 + \dfrac{v_0^2}{\omega_0^2}}$ (следует из $x_0 = A\cos\varphi$, $v_0 = -A\omega_0\sin\varphi$).`,
        steps: [
          r`$v_0/\omega_0 = ${tex(v0)}/${w} = ${tex(v0 / w)}$ м $= ${tex((v0 * 100) / w)}$ см.`,
          r`$A = \sqrt{${x0}^2 + ${tex((v0 * 100) / w)}^2} = ${tex(A)}$ см.`,
        ],
      };
    },
  },
  {
    id: 'osc-xva-at-time',
    topic: 1,
    title: '$x$, $v$, $a$ в заданный момент времени',
    make(rng) {
      const p = retry(
        rng,
        (g) => {
          const A = g.int(2, 10);
          const T = g.pick([0.5, 1, 2, 4]);
          const phase0 = g.pick(NICE_PHASES);
          const t = g.step(0.05, T, 0.05);
          const w = (2 * PI) / T;
          const ph = w * t + phase0.value;
          const x = A * Math.cos(ph);
          const v = -A * w * Math.sin(ph);
          const a = -A * w ** 2 * Math.cos(ph);
          return { A, T, phase0, t, w, ph, x, v, a };
        },
        // фаза не должна быть близка к кратной π/2, иначе один из ответов ≈ 0
        (q) => Math.abs(Math.cos(q.ph)) > 0.15 && Math.abs(Math.sin(q.ph)) > 0.15,
      );
      return {
        text: r`Точка колеблется по закону $x = ${p.A}\cos\left(\dfrac{2\pi}{${tex(p.T)}}t + ${p.phase0.tex}\right)$ (см, с). Найдите координату, скорость и ускорение в момент $t = ${tex(p.t)}$ с.`,
        answers: [signedNum(p.x, 'см', 'x'), signedNum(p.v, 'см/с', 'v'), signedNum(p.a, 'см/с²', 'a')],
        hint: r`$v = -A\omega\sin(\omega t + \varphi_0)$, $a = -A\omega^2\cos(\omega t + \varphi_0) = -\omega^2x$. Синус и косинус считайте от фазы в радианах.`,
        steps: [
          r`$\omega = 2\pi/T = ${tex(p.w)}$ рад/с, фаза $\omega t + \varphi_0 = ${tex(p.ph)}$ рад.`,
          r`$x = ${p.A}\cos(${tex(p.ph)}) = ${tex(p.x)}$ см.`,
          r`$v = -A\omega\sin(\dots) = ${tex(p.v)}$ см/с.`,
          r`$a = -\omega^2x = ${tex(p.a)}$ см/с².`,
        ],
      };
    },
  },

  // ───────────── Тема 2. Маятники ─────────────
  {
    id: 'pend-spring-force',
    topic: 2,
    title: 'Период пружинного маятника по $F$ и $\\Delta x$',
    make(rng) {
      const F = rng.step(0.1, 3, 0.1);
      const dx = rng.int(1, 8);
      const m = rng.step(0.05, 1, 0.05);
      const k = F / (dx / 100);
      const T = 2 * PI * Math.sqrt(m / k);
      return {
        text: `Под действием силы ${txt(F)} Н пружина растягивается на ${dx} см. Найдите период колебаний груза массой ${txt(m)} кг на этой пружине.`,
        answers: [num(T, 'с')],
        hint: r`$k = F/\Delta x$, $T = 2\pi\sqrt{m/k}$.`,
        steps: [
          r`$k = \dfrac{${tex(F)}}{${tex(dx / 100)}} = ${tex(k)}$ Н/м.`,
          r`$T = 2\pi\sqrt{\dfrac{${tex(m)}}{${tex(k)}}} = ${tex(T)}$ с.`,
        ],
      };
    },
  },
  {
    id: 'pend-physical-I',
    topic: 2,
    title: 'Момент инерции физического маятника по $T$, $m$, $d$',
    make(rng) {
      const T = rng.step(0.8, 3, 0.1);
      const m = rng.step(0.5, 10, 0.5);
      const d = rng.step(0.1, 0.8, 0.05);
      const I = (m * G * d * T ** 2) / (4 * PI ** 2);
      return {
        text: `Тело массой ${txt(m)} кг совершает малые колебания с периодом ${txt(T)} с вокруг горизонтальной оси. Расстояние от оси до центра масс ${txt(d)} м. Найдите момент инерции тела относительно оси.`,
        answers: [num(I, 'кг·м²')],
        hint: r`$T = 2\pi\sqrt{\dfrac{I}{mgd}} \Rightarrow I = \dfrac{mgdT^2}{4\pi^2}$.`,
        steps: [r`$I = \dfrac{${tex(m)}\cdot 9{,}8\cdot ${tex(d)}\cdot ${tex(T)}^2}{4\pi^2} = ${tex(I)}$ кг·м².`],
      };
    },
  },
  {
    id: 'pend-reduced-length',
    topic: 2,
    title: 'Приведённая длина $l_{пр} = I/(md)$',
    make(rng) {
      if (rng.next() < 0.5) {
        const p = retry(
          rng,
          (g) => ({ I: g.step(0.01, 0.5, 0.01), m: g.step(0.2, 3, 0.1), d: g.step(0.05, 0.5, 0.05) }),
          (p) => p.I >= p.m * p.d ** 2 * 1.2, // I = I_c + md² ⇒ I > md²
        );
        const l = p.I / (p.m * p.d);
        return {
          text: `Физический маятник массой ${txt(p.m)} кг имеет момент инерции ${txt(p.I)} кг·м² относительно оси подвеса; центр масс находится на расстоянии ${txt(p.d)} м от оси. Найдите приведённую длину маятника.`,
          answers: [num(l, 'м')],
          hint: r`$l_{пр} = \dfrac{I}{md}$ — длина математического маятника с тем же периодом.`,
          steps: [r`$l_{пр} = \dfrac{${tex(p.I)}}{${tex(p.m)}\cdot ${tex(p.d)}} = ${tex(l)}$ м.`],
        };
      }
      const p = retry(
        rng,
        (g) => ({ L: g.step(0.2, 2, 0.1), m: g.step(0.2, 3, 0.1), d: g.step(0.05, 0.5, 0.05) }),
        (p) => p.L > p.d * 1.2,
      );
      const I = p.L * p.m * p.d;
      return {
        text: `Математический маятник длиной ${txt(p.L)} м колеблется с той же частотой, что и физический маятник массой ${txt(p.m)} кг, центр масс которого находится в ${txt(p.d)} м от оси. Найдите момент инерции физического маятника.`,
        answers: [num(I, 'кг·м²')],
        hint: r`Равные частоты ⇒ $l = l_{пр} = \dfrac{I}{md}$.`,
        steps: [r`$I = lmd = ${tex(p.L)}\cdot ${tex(p.m)}\cdot ${tex(p.d)} = ${tex(I)}$ кг·м².`],
      };
    },
  },
  {
    id: 'pend-rod-with-ball',
    topic: 2,
    title: 'Стержень с грузом на конце',
    make(rng) {
      const l = rng.step(0.3, 1.5, 0.1);
      const k = rng.pick([0.5, 1, 2, 3]);
      const Iunits = 1 / 3 + k; // I/(ml²)
      const dUnits = (0.5 + k) / (1 + k); // d/l
      const T = 2 * PI * Math.sqrt((Iunits * l) / ((1 + k) * G * dUnits));
      const kWords = k === 1 ? 'равной массе стержня' : `в ${txt(k)} раза больше массы стержня`;
      return {
        text: `Тонкий однородный стержень длиной ${Math.round(l * 100)} см колеблется вокруг горизонтальной оси, проходящей через его конец. На другом конце закреплён маленький шарик массой, ${kWords}. Найдите период малых колебаний.`,
        answers: [num(T, 'с')],
        hint: r`$I = \tfrac13ml^2 + Ml^2$, центр масс системы $d = \dfrac{m\frac l2 + Ml}{m + M}$, $T = 2\pi\sqrt{\dfrac{I}{(m+M)gd}}$.`,
        steps: [
          r`$M = ${tex(k)}m$; $I = \left(\tfrac13 + ${tex(k)}\right)ml^2 = ${tex(Iunits)}\,ml^2$.`,
          r`$d = \dfrac{0{,}5 + ${tex(k)}}{1 + ${tex(k)}}\,l = ${tex(dUnits * l)}$ м.`,
          r`$T = 2\pi\sqrt{\dfrac{${tex(Iunits)}\cdot ${tex(l)}^2}{${tex(1 + k)}\cdot 9{,}8\cdot ${tex(dUnits * l)}}} = ${tex(T)}$ с.`,
        ],
      };
    },
  },
  {
    id: 'pend-ring',
    topic: 2,
    title: 'Кольцо на оси через точку окружности',
    make(rng) {
      const R = rng.int(5, 60); // см
      const askOmega = rng.next() < 0.5;
      const w = Math.sqrt(G / (2 * (R / 100)));
      const T = (2 * PI) / w;
      return {
        text: `Тонкое кольцо радиусом ${R} см колеблется вокруг горизонтальной оси, перпендикулярной плоскости кольца и проходящей через точку на его окружности. Найдите ${askOmega ? 'циклическую частоту' : 'период'} малых колебаний.`,
        answers: [askOmega ? num(w, 'с⁻¹') : num(T, 'с')],
        hint: r`$I = mR^2 + mR^2 = 2mR^2$ (Штейнер), $d = R$, $T = 2\pi\sqrt{\dfrac{2R}{g}}$.`,
        steps: [
          r`$I = 2mR^2$, $d = R$ $\Rightarrow \omega = \sqrt{\dfrac{mgR}{2mR^2}} = \sqrt{\dfrac{g}{2R}} = ${tex(w)}$ с⁻¹.`,
          askOmega ? r`Ответ: $\omega = ${tex(w)}$ с⁻¹.` : r`$T = 2\pi/\omega = ${tex(T)}$ с.`,
        ],
      };
    },
  },
  {
    id: 'pend-potential-cos',
    topic: 2,
    title: 'Малые колебания в поле $U = U_0(1 - \\cos ax)$',
    make(rng) {
      const m = rng.step(0.01, 0.5, 0.01);
      const U0 = rng.step(0.1, 5, 0.1);
      const a = rng.int(1, 20);
      const T = 2 * PI * Math.sqrt(m / (a ** 2 * U0));
      return {
        text: r`Частица массой ${txt(m)} кг движется в поле с потенциальной энергией $U = U_0(1 - \cos ax)$, где $U_0 = ${tex(U0)}$ Дж, $a = ${a}$ м⁻¹. Найдите период малых колебаний около положения равновесия.`,
        answers: [num(T, 'с')],
        hint: r`При малых $x$: $U \approx \dfrac{U_0a^2x^2}{2}$, то есть $k_{эфф} = U_0a^2$.`,
        steps: [
          r`$k_{эфф} = U''(0) = U_0a^2 = ${tex(U0)}\cdot ${a}^2 = ${tex(U0 * a ** 2)}$ Н/м.`,
          r`$T = 2\pi\sqrt{\dfrac{m}{k_{эфф}}} = 2\pi\sqrt{\dfrac{${tex(m)}}{${tex(U0 * a ** 2)}}} = ${tex(T)}$ с.`,
        ],
      };
    },
  },

  // ───────────── Тема 3. Затухающие колебания ─────────────
  {
    id: 'damp-amplitude-times',
    topic: 3,
    title: 'Уменьшение амплитуды за $n\\cdot t$',
    make(rng) {
      const k = rng.pick([1.5, 2, 3, 4]);
      const t = rng.pick([10, 20, 30, 60]);
      const n = rng.int(2, 4);
      const result = k ** n;
      return {
        text: `Амплитуда затухающих колебаний за ${t} с уменьшилась в ${txt(k)} раза. Во сколько раз она уменьшится за ${n * t} с?`,
        answers: [num(result, 'раз')],
        hint: r`$A = A_0e^{-\beta t}$: за равные промежутки амплитуда уменьшается в одинаковое число раз.`,
        steps: [r`$e^{\beta\cdot ${n * t}} = \left(e^{\beta\cdot ${t}}\right)^{${n}} = ${tex(k)}^{${n}} = ${tex(result)}$.`],
      };
    },
  },
  {
    id: 'damp-tau-from-N',
    topic: 3,
    title: 'Время релаксации по числу колебаний $N$ и частоте',
    make(rng) {
      const N = rng.int(5, 50);
      const p = rng.pick([1, 2, 3]);
      const nu = rng.int(1, 20);
      const t = N / nu;
      const tau = t / p;
      const eTex = p === 1 ? 'e' : `e^{${p}}`;
      return {
        text: r`Амплитуда затухающих колебаний за ${N} колебаний уменьшилась в $${eTex}$ раз. Частота колебаний ${nu} Гц. Найдите время релаксации.`,
        answers: [num(tau, 'с')],
        hint: r`$t = N/\nu$, $\beta t = \ln\dfrac{A_0}{A}$, $\tau = 1/\beta$.`,
        steps: [
          r`$t = N/\nu = ${N}/${nu} = ${tex(t)}$ с.`,
          r`$\beta t = ${p} \Rightarrow \tau = \dfrac{1}{\beta} = \dfrac{t}{${p}} = ${tex(tau)}$ с.`,
        ],
      };
    },
  },
  {
    id: 'damp-tau-from-decrement',
    topic: 3,
    title: 'Время релаксации по $\\lambda$ и $\\nu$',
    make(rng) {
      const lam = rng.step(0.01, 0.5, 0.01);
      const nu = rng.int(1, 50);
      const tau = 1 / (lam * nu);
      return {
        text: `Частота затухающих колебаний ${nu} Гц, логарифмический декремент затухания ${txt(lam)}. Найдите время релаксации.`,
        answers: [num(tau, 'с')],
        hint: r`$\lambda = \beta T = \beta/\nu$, $\tau = 1/\beta$.`,
        steps: [r`$\beta = \lambda\nu = ${tex(lam * nu)}$ с⁻¹, $\tau = \dfrac{1}{\lambda\nu} = ${tex(tau)}$ с.`],
      };
    },
  },
  {
    id: 'damp-Ne',
    topic: 3,
    title: 'Число колебаний $N_e = 1/\\lambda$',
    make(rng) {
      const lam = rng.pick([0.01, 0.02, 0.025, 0.04, 0.05, 0.1, 0.2, 0.25]);
      const p = rng.pick([0.5, 1, 2]);
      const N = p / lam;
      if (rng.next() < 0.5) {
        const eTex = p === 1 ? 'e' : `e^{${tex(p)}}`;
        return {
          text: r`Логарифмический декремент затухания ${txt(lam)}. Через сколько колебаний амплитуда уменьшится в $${eTex}$ раз?`,
          answers: [num(N, 'колебаний')],
          hint: r`За $N$ колебаний $\ln\dfrac{A_0}{A} = N\lambda$.`,
          steps: [r`$N\lambda = ${tex(p)} \Rightarrow N = ${tex(p)}/${tex(lam)} = ${tex(N)}$.`],
        };
      }
      const Ne = Math.round(1 / lam);
      return {
        text: `Амплитуда колебаний уменьшилась в e раз за ${Ne} периодов. Найдите логарифмический декремент затухания.`,
        answers: [num(1 / Ne, '')],
        hint: r`$N_e\lambda = 1$.`,
        steps: [r`$\lambda = 1/N_e = 1/${Ne} = ${tex(1 / Ne)}$.`],
      };
    },
  },
  {
    id: 'damp-beta-from-period',
    topic: 3,
    title: 'Коэффициент затухания по изменению периода',
    make(rng) {
      const T0 = rng.step(0.5, 3, 0.1);
      const p = rng.int(2, 30);
      const w0 = (2 * PI) / T0;
      const w = w0 / (1 + p / 100);
      const beta = safeSqrt(w0 ** 2 - w ** 2);
      return {
        text: `Период малых колебаний груза на пружине в воздухе ${txt(T0)} с. В вязкой жидкости период увеличился на ${p} %. Найдите коэффициент затухания.`,
        answers: [num(beta, 'с⁻¹')],
        hint: r`$\omega = \sqrt{\omega_0^2 - \beta^2} \Rightarrow \beta = \sqrt{\omega_0^2 - \omega^2}$.`,
        steps: [
          r`$\omega_0 = 2\pi/T_0 = ${tex(w0)}$ рад/с, $\omega = \dfrac{2\pi}{${tex(1 + p / 100)}T_0} = ${tex(w)}$ рад/с.`,
          r`$\beta = \sqrt{\omega_0^2 - \omega^2} = ${tex(beta)}$ с⁻¹.`,
        ],
      };
    },
  },
  {
    id: 'damp-decrement-from-tau',
    topic: 3,
    title: 'Декремент $\\lambda$ по длине маятника и $\\tau$',
    make(rng) {
      const p = retry(
        rng,
        (g) => ({ l: g.step(0.2, 2, 0.1), tau: g.step(0.5, 10, 0.25) }),
        (p) => p.tau > 2 / Math.sqrt(G / p.l), // β < ω₀/2 — колебания, а не апериодика
      );
      const beta = 1 / p.tau;
      const w0 = Math.sqrt(G / p.l);
      const w = safeSqrt(w0 ** 2 - beta ** 2);
      const T = (2 * PI) / w;
      return {
        text: `Математический маятник длиной ${Math.round(p.l * 100)} см колеблется в вязкой среде. Время релаксации ${txt(p.tau)} с. Найдите логарифмический декремент затухания.`,
        answers: [num(beta * T, '')],
        hint: r`$\beta = 1/\tau$, $\omega = \sqrt{g/l - \beta^2}$, $\lambda = \beta T = 2\pi\beta/\omega$.`,
        steps: [
          r`$\beta = 1/\tau = ${tex(beta)}$ с⁻¹, $\omega_0 = \sqrt{g/l} = ${tex(w0)}$ рад/с.`,
          r`$\omega = \sqrt{\omega_0^2 - \beta^2} = ${tex(w)}$ рад/с, $T = 2\pi/\omega = ${tex(T)}$ с.`,
          r`$\lambda = \beta T = ${tex(beta * T)}$.`,
        ],
      };
    },
  },
];
