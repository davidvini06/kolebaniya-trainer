/**
 * Шаблоны Теста №4 «Колебания и волны» в формулировках контрольной:
 * уравнение колебаний по начальному условию, графики x(t) и a(t), E_k max,
 * уравнение волны ξ = A·sin(ωt − kx) в обе стороны.
 */
import { maxKinetic, omegaFromAmplitudes, waveCoefficients, waveFromEquation } from '../../learn/physics';
import type { GraphPanel } from '../../lib/figures';
import { tex, txt } from '../../lib/format';
import { type GeneratorTemplate, PI, choice, num, piTex, r, retry, round3 } from './common';

/** Число для условия как в КР: 3,14 · 62,8 · 0,2 (без степеней десяти). */
function plain(x: number): string {
  return String(round3(x)).replace('.', '{,}');
}

export const TEST4_TEMPLATES: GeneratorTemplate[] = [
  {
    id: 'kr-osc-equation',
    topic: 1,
    kr: 4,
    title: 'Уравнение колебаний по начальному условию',
    make(rng) {
      const Acm = rng.int(2, 20);
      const byNu = rng.next() < 0.35;
      const w = byNu ? 0 : rng.int(1, 10);
      const nu = byNu ? rng.pick([0.5, 1, 2, 3, 4, 5]) : 0;
      const omega = byNu ? 2 * PI * nu : w;
      const velocityMax = rng.next() < 0.5;
      const options = ['x = A·sin ωt', 'x = A·cos ωt'];
      const fnTex = velocityMax ? '\\sin' : '\\cos';
      const omegaTex = byNu ? piTex(Math.round(4 * nu), 2) : String(w);
      const freqText = byNu ? `частотой ν = ${txt(nu)} Гц` : `циклической частотой ω = ${w} рад/с`;
      return {
        text: `Материальная точка совершает гармонические колебания с амплитудой A = ${Acm} см и ${freqText}. В момент времени, принятый за начальный, ${velocityMax ? 'проекция скорости точки максимальна' : 'смещение точки максимально'}. Напишите уравнение колебаний (в СИ): выберите вид уравнения и укажите A и ω.`,
        answers: [choice(velocityMax ? 0 : 1, options, 'Вид уравнения'), num(Acm / 100, 'м', 'A'), num(omega, 'рад/с', 'ω')],
        hint: velocityMax
          ? r`Скорость максимальна, когда точка проходит **положение равновесия** ($x = 0$) — значит при $t = 0$ $x = 0$: это синус.`
          : r`Смещение максимально в **крайней точке** ($x = A$) — при $t = 0$ $x = A$: это косинус.`,
        steps: [
          velocityMax
            ? r`При $t = 0$ скорость максимальна (и положительна) ⇒ точка в положении равновесия и идёт в $+x$: $x(0) = 0$, $v(0) = +A\omega$. Подходит $x = A\sin\omega t$: $x(0) = 0$, $v = A\omega\cos\omega t$, $v(0) = A\omega$ ✓.`
            : r`При $t = 0$ смещение максимально ⇒ $x(0) = A$. Подходит $x = A\cos\omega t$: $\cos 0 = 1$ ✓.`,
          r`Амплитуду — в метры: $A = ${Acm}$ см $= ${tex(Acm / 100)}$ м.`,
          byNu ? r`Дана обычная частота, а в уравнение идёт циклическая: $\omega = 2\pi\nu = 2\pi\cdot ${tex(nu)} = ${omegaTex} \approx ${tex(omega)}$ рад/с.` : r`$\omega = ${w}$ рад/с дана сразу.`,
          r`Ответ: $$x = ${tex(Acm / 100)}\,${fnTex}\,${omegaTex}\,t\ \text{(м)}$$`,
        ],
      };
    },
  },
  {
    id: 'kr-osc-graphs',
    topic: 1,
    kr: 4,
    title: 'Период / частота по графикам $x(t)$ и $a(t)$',
    make(rng) {
      const p = retry(
        rng,
        (g) => ({ w: g.pick([2, 4, 5, 10, 20]), X: g.pick([0.02, 0.04, 0.05, 0.1, 0.2, 0.4]) }),
        (p) => p.w * p.w * p.X >= 1 && p.w * p.w * p.X <= 40,
      );
      const amax = round3(p.w * p.w * p.X);
      const T = (2 * PI) / p.w;
      const quarter = round3(T / 4);
      const pts = (f: (t: number) => number) => Array.from({ length: 81 }, (_, i) => {
        const t = (i / 80) * (T / 2);
        return [t, f(t)] as [number, number];
      });
      const xPanel: GraphPanel = {
        xLabel: 't, с', yLabel: 'x, м',
        points: pts((t) => p.X * Math.sin(p.w * t)),
        xRange: [0, T / 2 * 1.08], yRange: [-p.X * 0.6, p.X * 1.25],
        xTicks: [quarter, round3(T / 2)], yTicks: [-p.X / 2, 0, p.X / 2, p.X],
      };
      const aPanel: GraphPanel = {
        xLabel: 't, с', yLabel: 'a, м/с²',
        points: pts((t) => -amax * Math.sin(p.w * t)),
        xRange: [0, T / 2 * 1.08], yRange: [-amax * 1.25, amax * 0.6],
        xTicks: [quarter, round3(T / 2)], yTicks: [-amax, -amax / 2, 0, amax / 2],
      };
      const askNu = rng.next() < 0.5;
      const w = omegaFromAmplitudes(p.X, amax);
      const Tcalc = (2 * PI) / w;
      return {
        text: `На рисунках изображены зависимости от времени координаты и ускорения материальной точки, колеблющейся по гармоническому закону. Найдите ${askNu ? 'частоту' : 'период'} колебаний.`,
        figure: { type: 'graphs', panels: [xPanel, aPanel] },
        answers: [askNu ? num(1 / Tcalc, 'Гц') : num(Tcalc, 'с')],
        hint: r`$a_{max} = \omega^2x_{max}$ ⇒ $\omega = \sqrt{a_{max}/x_{max}}$; дальше $T = 2\pi/\omega$, $\nu = 1/T$.`,
        steps: [
          r`С графиков: $x_{max} = ${tex(p.X)}$ м, $|a|_{max} = ${tex(amax)}$ м/с². (Ускорение в противофазе с $x$: когда $x$ максимален, $a$ минимально.)`,
          r`При гармонических колебаниях $a = -\omega^2x$, поэтому $a_{max} = \omega^2x_{max}$ и $\omega = \sqrt{\dfrac{a_{max}}{x_{max}}} = \sqrt{\dfrac{${tex(amax)}}{${tex(p.X)}}} = ${tex(w)}$ рад/с.`,
          askNu
            ? r`$T = \dfrac{2\pi}{\omega} = ${tex(Tcalc)}$ с, $\nu = \dfrac1T = \dfrac{\omega}{2\pi} = ${tex(1 / Tcalc)}$ Гц.`
            : r`$T = \dfrac{2\pi}{\omega} = \dfrac{2\pi}{${tex(w)}} = ${tex(Tcalc)}$ с.`,
          r`Проверка по оси времени: максимум $x$ — через четверть периода, при $t \approx ${tex(quarter)}$ с, значит $T \approx 4\cdot ${tex(quarter)} \approx ${tex(4 * quarter)}$ с ✓.`,
        ],
      };
    },
  },
  {
    id: 'kr-osc-ek-max',
    topic: 1,
    kr: 4,
    title: 'Максимальная кинетическая энергия по закону $x(t)$',
    make(rng) {
      const m = rng.pick([0.1, 0.2, 0.5, 1, 2, 4, 5, 8, 10]);
      const A = rng.pick([0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5]);
      const w = rng.pick([2, 4, 5, 10, 20, 50]);
      const fn = rng.pick(['sin', 'cos']);
      const fnTex = `\\${fn}`;
      const vmax = A * w;
      const E = maxKinetic(m, A, w);
      return {
        text: `Тело массой m = ${txt(m)} кг колеблется по закону $x = ${plain(A)}\\${fn}\\,${w}t$ (м). Чему равна максимальная кинетическая энергия тела (в Дж)?`,
        answers: [num(E, 'Дж')],
        hint: r`Из уравнения: $A$ и $\omega$. $v_{max} = A\omega$, $E_{k,max} = \dfrac{mv_{max}^2}{2} = \dfrac{m(A\omega)^2}{2}$.`,
        steps: [
          r`Сравниваем с $x = A${fnTex}\,\omega t$: $A = ${tex(A)}$ м, $\omega = ${w}$ рад/с.`,
          r`Скорость максимальна в положении равновесия: $v_{max} = A\omega = ${tex(A)}\cdot ${w} = ${tex(vmax)}$ м/с.`,
          r`$E_{k,max} = \dfrac{m(A\omega)^2}{2} = \dfrac{${tex(m)}\cdot ${tex(vmax)}^2}{2} = ${tex(E)}$ Дж.`,
        ],
      };
    },
  },
  {
    id: 'kr-wave-read',
    topic: 4,
    kr: 4,
    title: 'Скорость, длина волны, частота по уравнению $\\xi = A\\sin(\\omega t - kx)$',
    make(rng) {
      const n = rng.pick([0.5, 1, 2, 3, 4, 5, 10]);
      const lam = rng.pick([0.05, 0.1, 0.2, 0.4, 0.5, 1, 2, 4, 5]);
      const A = rng.pick([0.01, 0.05, 0.1, 0.2, 0.3]);
      const wShown = round3(PI * n);
      const kShown = round3((2 * PI) / lam);
      const ask = rng.pick(['v', 'lambda', 'nu'] as const);
      const { v, lambda, nu } = waveFromEquation(wShown, kShown);
      const eq = r`$\xi = ${plain(A)}\sin(${plain(wShown)}t - ${plain(kShown)}x)$`;
      const what = { v: 'скорость распространения волны', lambda: 'длину волны', nu: 'частоту волны (в Гц)' }[ask];
      const read = r`Сравниваем с $\xi = A\sin(\omega t - kx)$: $\omega = ${tex(wShown)}$ рад/с, $k = ${tex(kShown)}$ рад/м.`;
      const stepsByAsk = {
        v: [read, r`Скорость волны — отношение коэффициентов: $v = \dfrac{\omega}{k} = \dfrac{${tex(wShown)}}{${tex(kShown)}} = ${tex(v)}$ м/с.`],
        lambda: [read, r`$k = \dfrac{2\pi}{\lambda} \Rightarrow \lambda = \dfrac{2\pi}{k} = \dfrac{6{,}28}{${tex(kShown)}} = ${tex(lambda)}$ м.`],
        nu: [read, r`$\omega = 2\pi\nu \Rightarrow \nu = \dfrac{\omega}{2\pi} = \dfrac{${tex(wShown)}}{6{,}28} = ${tex(nu)}$ Гц.`],
      };
      return {
        text: `Уравнение плоской синусоидальной волны, распространяющейся вдоль оси OX, имеет вид ${eq}. Найдите ${what}.`,
        answers: [ask === 'v' ? num(v, 'м/с') : ask === 'lambda' ? num(lambda, 'м') : num(nu, 'Гц')],
        hint: r`Перед $t$ стоит $\omega$, перед $x$ — $k$. $v = \omega/k$, $\lambda = 2\pi/k$, $\nu = \omega/(2\pi)$.`,
        steps: [
          ...stepsByAsk[ask],
          r`Заодно всё остальное: $v = ${tex(v)}$ м/с, $\lambda = ${tex(lambda)}$ м, $\nu = ${tex(nu)}$ Гц, $T = ${tex(1 / nu)}$ с. Проверка: $v = \lambda\nu = ${tex(lambda * nu)}$ ✓.`,
        ],
      };
    },
  },
  {
    id: 'kr-wave-write',
    topic: 4,
    kr: 4,
    title: 'Записать уравнение волны по $T$, $\\nu$, $v$, $\\lambda$',
    make(rng) {
      const Acm = rng.pick([1, 2, 5, 10, 20]);
      const kind = rng.pick(['Tv', 'Tl', 'nl', 'nv'] as const);
      let T: number, lam: number, given: string;
      if (kind === 'Tv' || kind === 'Tl') {
        T = rng.pick([0.5, 1, 2, 4]);
        if (kind === 'Tv') {
          const v = rng.int(1, 6);
          lam = v * T;
          given = `период колебаний ${txt(T)} с и скорость ${v} м/с`;
        } else {
          lam = rng.pick([0.5, 1, 2, 3, 4, 5, 10]);
          given = `период колебаний ${txt(T)} с и длина волны ${txt(lam)} м`;
        }
      } else {
        const nu = rng.pick([0.5, 1, 2, 5, 10]);
        T = 1 / nu;
        lam = rng.pick([0.5, 1, 2, 4, 5]);
        given = kind === 'nl'
          ? `частота колебаний ${txt(nu)} Гц и длина волны ${txt(lam)} м`
          : `частота колебаний ${txt(nu)} Гц и скорость ${txt(lam * nu)} м/с`;
      }
      const { w: omega, k } = waveCoefficients(T, lam);
      // ω/π = 2/T = 4/(2T), k/π = 2/λ = 4/(2λ); 2T и 2λ — целые
      const byPeriod = kind === 'Tv' || kind === 'Tl';
      const wTex = byPeriod ? piTex(4, Math.round(2 * T)) : piTex(Math.round(4 / T), 2);
      const kTex = piTex(4, Math.round(2 * lam));
      const A = Acm / 100;
      const first = kind === 'Tv' || kind === 'Tl'
        ? r`$\omega = \dfrac{2\pi}{T} = \dfrac{2\pi}{${tex(T)}} = ${wTex} \approx ${tex(omega)}$ рад/с.`
        : r`$\omega = 2\pi\nu = 2\pi\cdot ${tex(1 / T)} = ${wTex} \approx ${tex(omega)}$ рад/с.`;
      const second = kind === 'Tv'
        ? r`Длина волны: $\lambda = vT = ${tex(lam / T)}\cdot ${tex(T)} = ${tex(lam)}$ м. Волновое число $k = \dfrac{2\pi}{\lambda} = ${kTex} \approx ${tex(k)}$ рад/м.`
        : kind === 'nv'
          ? r`Длина волны: $\lambda = \dfrac{v}{\nu} = \dfrac{${tex(lam / T)}}{${tex(1 / T)}} = ${tex(lam)}$ м. Волновое число $k = \dfrac{2\pi}{\lambda} = ${kTex} \approx ${tex(k)}$ рад/м.`
          : r`Волновое число: $k = \dfrac{2\pi}{\lambda} = \dfrac{2\pi}{${tex(lam)}} = ${kTex} \approx ${tex(k)}$ рад/м.`;
      return {
        text: `Напишите уравнение плоской синусоидальной волны $\\xi = A\\sin(\\omega t - kx)$, если ${given}. Амплитуда ${Acm} см. Укажите A, ω и k (можно через π: «pi/3», «2π»).`,
        answers: [num(A, 'м', 'A'), num(omega, 'рад/с', 'ω'), num(k, 'рад/м', 'k')],
        hint: r`$\omega = \dfrac{2\pi}{T} = 2\pi\nu$, $k = \dfrac{2\pi}{\lambda}$, $\lambda = vT = \dfrac v\nu$. Амплитуду — в метры.`,
        steps: [
          r`Амплитуда: $A = ${Acm}$ см $= ${tex(A)}$ м.`,
          first,
          second,
          r`Ответ: $$\xi = ${tex(A)}\sin\left(${wTex}\,t - ${kTex}\,x\right)$$`,
        ],
      };
    },
  },
];
