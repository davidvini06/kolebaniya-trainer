/**
 * Шаблоны Теста №3 «Магнитное поле и электромагнитная индукция»:
 * тема 9 (силы Ампера и Лоренца, поле прямого тока) и тема 10 (ЭМИ, самоиндукция).
 * Формулировки повторяют варианты контрольной, числа — случайные.
 */
import { E_CHARGE, G, M_E } from '../../lib/constants';
import type { GraphPanel, WireDir } from '../../lib/figures';
import { tex, txt } from '../../lib/format';
import type { Rng } from '../../lib/random';
import {
  bFromMomentum, crossedSpeed, hangingRodCurrent, larmorPeriod, lorentzNearWire, meanEmf, radiusRatio, sectionOf,
  specificChargeCrossed, specificChargeFromRadius, specificChargeFromSpeed, speedAfterAcceleration, wireField, zeroFieldPoint,
} from '../../learn/physics';
import { type GeneratorTemplate, choice, num, r, retry, round3 } from './common';

/** Деления оси от 0 (или min) до max с шагом step. */
function ticks(min: number, max: number, step: number): number[] {
  const out: number[] = [];
  for (let v = min; v <= max + 1e-9; v += step) out.push(Number(v.toFixed(6)));
  return out;
}

/** Кусочно-линейный график I(t) как в контрольной: начинается и кончается нулём, шаг 5 с. */
function currentGraph(rng: Rng): number[] {
  const segments = rng.pick([4, 4, 5]);
  const tens = rng.next() < 0.7;
  const vals = [0];
  for (let i = 1; i < segments; i++) {
    const prev = vals[i - 1];
    // иногда «полочка» — ток не меняется
    if (i > 1 && rng.next() < 0.3) vals.push(prev);
    else vals.push(tens ? rng.int(1, 4) * 10 : rng.int(1, 8) * 5);
  }
  vals.push(0);
  return vals;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const MAGNETISM_TEMPLATES: GeneratorTemplate[] = [
  // ───────────── Тема 10. ЭМИ и самоиндукция ─────────────
  {
    id: 'emi-self-graph',
    topic: 10,
    kr: 3,
    title: 'Средняя ЭДС самоиндукции по графику $I(t)$',
    make(rng) {
      const vals = currentGraph(rng);
      const changing = vals.slice(0, -1).map((_, i) => i).filter((i) => vals[i] !== vals[i + 1]);
      const i = rng.pick(changing);
      const L = rng.pick([1, 2, 3, 4, 5]); // мГн
      const t1 = i * 5, t2 = t1 + 5;
      const dI = Math.abs(vals[i + 1] - vals[i]); // мА
      const eps = L * meanEmf(dI, 5); // мГн·мА/с = мкВ
      const maxI = Math.max(...vals);
      const step = vals.every((v) => v % 10 === 0) ? 10 : 5;
      const panel: GraphPanel = {
        xLabel: 't, с', yLabel: 'I, мА',
        points: vals.map((v, k) => [k * 5, v]),
        xRange: [0, (vals.length - 1) * 5 + 2],
        yRange: [0, maxI + step],
        xTicks: ticks(5, (vals.length - 1) * 5, 5),
        yTicks: ticks(step, maxI, step),
      };
      return {
        text: `На рисунке показана зависимость силы тока от времени в электрической цепи с индуктивностью ${L} мГн. Модуль среднего значения ЭДС самоиндукции на интервале от ${t1} с до ${t2} с равен (в мкВ)…`,
        figure: { type: 'graphs', panels: [panel] },
        answers: [num(eps, 'мкВ')],
        hint: r`$\langle\mathcal E_s\rangle = L\dfrac{|\Delta I|}{\Delta t}$. Сними с графика ток в начале и в конце интервала.`,
        steps: [
          r`С графика: $I(${t1}) = ${vals[i]}$ мА, $I(${t2}) = ${vals[i + 1]}$ мА. Значит $|\Delta I| = ${dI}$ мА $= ${tex(dI * 1e-3)}$ А, $\Delta t = 5$ с.`,
          r`$\langle\mathcal E_s\rangle = L\dfrac{|\Delta I|}{\Delta t} = ${L}\cdot10^{-3}\cdot\dfrac{${tex(dI * 1e-3)}}{5} = ${tex(eps * 1e-6)}$ В $= ${tex(eps)}$ мкВ.`,
          r`Лайфхак: мГн · мА / с = $10^{-6}$ В = мкВ, поэтому сразу $\dfrac{${L}\cdot${dI}}{5} = ${tex(eps)}$ мкВ.`,
        ],
      };
    },
  },
  {
    id: 'emi-flux-graph',
    topic: 10,
    kr: 3,
    title: 'Индукционный ток по графику $\\Phi(t)$',
    make(rng) {
      const durations = Array.from({ length: 5 }, () => rng.pick([1, 1, 2]));
      const bounds = [0];
      for (const d of durations) bounds.push(bounds[bounds.length - 1] + d);
      const vals = [0];
      for (let k = 1; k <= 5; k++) {
        const prev = vals[k - 1];
        if (rng.next() < 0.25) vals.push(prev);
        else vals.push(retry(rng, (g) => g.int(-4, 4), (v) => v !== prev));
      }
      const changing = [0, 1, 2, 3, 4].filter((k) => vals[k] !== vals[k + 1]);
      const k = rng.pick(changing);
      const dPhi = Math.abs(vals[k + 1] - vals[k]);
      const dt = durations[k];
      const eps = meanEmf(dPhi, dt);
      const kOhm = rng.next() < 0.5;
      const R = kOhm ? rng.pick([0.1, 0.2, 0.4, 0.5]) : rng.pick([2, 4, 5, 8, 10]);
      const Rohm = kOhm ? R * 1000 : R;
      const I = eps / Rohm;
      const panel: GraphPanel = {
        xLabel: 't, с', yLabel: 'Φ, Вб',
        points: vals.map((v, j) => [bounds[j], v]),
        xRange: [0, bounds[5] + 0.6],
        yRange: [-4.6, 4.6],
        xTicks: bounds.slice(1),
        yTicks: [-4, -2, 2, 4],
        intervals: LETTERS.map((label, j) => ({ from: bounds[j], to: bounds[j + 1], label })),
      };
      return {
        text: `На рисунке показана зависимость от времени магнитного потока, пронизывающего проводящий контур, сопротивление которого равно ${txt(R)} ${kOhm ? 'кОм' : 'Ом'}. Индукционный ток в контуре, соответствующий интервалу **${LETTERS[k]}**, равен (в ${kOhm ? 'мА' : 'А'})…`,
        figure: { type: 'graphs', panels: [panel] },
        answers: [kOhm ? num(I * 1e3, 'мА') : num(I, 'А')],
        hint: r`$|\mathcal E_i| = \left|\dfrac{\Delta\Phi}{\Delta t}\right|$ — это наклон графика на участке; $I = \dfrac{|\mathcal E_i|}{R}$.`,
        steps: [
          r`Участок ${LETTERS[k]}: от $t = ${tex(bounds[k])}$ с до $t = ${tex(bounds[k + 1])}$ с, поток меняется от ${vals[k]} до ${vals[k + 1]} Вб. $|\Delta\Phi| = ${dPhi}$ Вб, $\Delta t = ${dt}$ с.`,
          r`ЭДС индукции (закон Фарадея): $|\mathcal E_i| = \dfrac{|\Delta\Phi|}{\Delta t} = \dfrac{${dPhi}}{${dt}} = ${tex(eps)}$ В.`,
          r`Ток: $I = \dfrac{|\mathcal E_i|}{R} = \dfrac{${tex(eps)}}{${tex(Rohm)}} = ${tex(I)}$ А${kOhm ? r` $= ${tex(I * 1e3)}$ мА` : ''}.`,
          r`Не забудь: на «полочке» (поток не меняется) ток равен нулю, а чем круче участок — тем больше ток.`,
        ],
      };
    },
  },

  // ───────────── Тема 9. Сила Ампера ─────────────
  {
    id: 'amp-hanging-rod',
    topic: 9,
    kr: 3,
    title: 'Проводник на нитях: натяжение нитей равно нулю',
    make(rng) {
      const field: WireDir = rng.pick(['in', 'out'] as const);
      const fieldWords = field === 'in' ? 'направлен от нас' : 'направлен к нам';
      const dirIdx = field === 'in' ? 0 : 1;
      const options = ['от L к M', 'от M к L'];
      const handStep = field === 'in'
        ? r`Правило левой руки: линии $\vec B$ входят в ладонь — поле идёт **от нас**, значит ладонь смотрит на нас. Большой палец — вверх (туда нужна сила Ампера). Тогда четыре пальца показывают **вправо**: ток течёт **от L к M**.`
        : r`Правило левой руки: линии $\vec B$ входят в ладонь — поле идёт **на нас**, значит ладонь смотрит от нас (в лист). Большой палец — вверх. Четыре пальца показывают **влево**: ток течёт **от M к L**.`;
      const askNumber = rng.next() < 0.6;
      if (!askNumber) {
        return {
          text: `На рисунке изображён проводник массой $m$, подвешенный на проводящих нитях, через которые подведён ток. Вектор магнитной индукции ${fieldWords}. Укажите направление тока в проводнике, при котором сила натяжения нитей будет равной нулю.`,
          figure: { type: 'rod', field },
          answers: [choice(dirIdx, options, 'Ток течёт')],
          hint: r`Натяжение нулевое, если сила Ампера направлена **вверх** и уравновешивает $mg$. Направление — по правилу левой руки.`,
          steps: [
            r`Чтобы нити не натягивались, сила Ампера должна смотреть вверх и быть равной силе тяжести: $F_A = mg$.`,
            handStep,
          ],
        };
      }
      const mG = rng.int(1, 20) * 5;
      const lCm = rng.int(2, 10) * 5;
      const B = rng.pick([0.05, 0.1, 0.2, 0.25, 0.4, 0.5]);
      const I = hangingRodCurrent(mG * 1e-3, B, lCm * 1e-2, G);
      return {
        text: `На рисунке изображён проводник массой ${mG} г и длиной ${lCm} см, подвешенный на проводящих нитях, через которые подведён ток. Вектор магнитной индукции ${fieldWords} и равен ${txt(B)} Тл. Укажите направление тока и найдите силу тока в проводнике, при которой сила натяжения нитей будет равна нулю.`,
        figure: { type: 'rod', field },
        answers: [choice(dirIdx, options, 'Ток течёт'), num(I, 'А', 'Сила тока')],
        hint: r`Натяжение нулевое ⇔ $F_A = IBl = mg$, сила Ампера направлена вверх. Направление тока — по правилу левой руки.`,
        steps: [
          r`Нити не натянуты, значит сила Ампера держит проводник вместо них: $F_A = mg$, и направлена она вверх.`,
          handStep,
          r`$IBl = mg \Rightarrow I = \dfrac{mg}{Bl} = \dfrac{${tex(mG * 1e-3)}\cdot 9{,}8}{${tex(B)}\cdot ${tex(lCm * 1e-2)}} = ${tex(I)}$ А.`,
        ],
      };
    },
  },

  // ───────────── Тема 9. Скрещенные поля ─────────────
  {
    id: 'lor-crossed-fields',
    topic: 9,
    kr: 3,
    title: 'Скрещенные поля $E \\perp B$: $v = E/B$, удельный заряд',
    make(rng) {
      const EkV = rng.int(1, 20) * 5; // кВ/м
      if (rng.next() < 0.5) {
        const B = rng.pick([0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.4, 0.5]);
        const v = crossedSpeed(EkV * 1e3, B);
        return {
          text: `Перпендикулярно магнитному полю с индукцией ${txt(B)} Тл возбуждено электрическое поле с напряжённостью ${EkV} кВ/м. Перпендикулярно обоим полям движется, не отклоняясь от прямолинейной траектории, заряженная частица. Найдите её скорость.`,
          answers: [num(v, 'м/с')],
          hint: r`Летит прямо ⇒ силы уравновешены: $qE = qvB$.`,
          steps: [
            r`На частицу действуют электрическая сила $qE$ и сила Лоренца $qvB$. Они направлены противоположно, и раз траектория прямая — равны.`,
            r`$qE = qvB \Rightarrow v = \dfrac{E}{B} = \dfrac{${tex(EkV * 1e3)}}{${tex(B)}} = ${tex(v)}$ м/с. Заряд и масса сократились — это фильтр скоростей.`,
          ],
        };
      }
      const U = rng.pick([100, 200, 400, 500, 800, 1000, 2000]);
      const BmT = rng.pick([5, 10, 20, 25, 40, 50, 100]);
      const B = BmT * 1e-3;
      const v = (EkV * 1e3) / B;
      const qm = specificChargeCrossed(EkV * 1e3, U, B);
      return {
        text: `Заряженная частица, пройдя ускоряющую разность потенциалов ${U} В, влетает в однородные скрещенные под прямым углом магнитное поле с индукцией ${BmT} мТл и электрическое поле с напряжённостью ${EkV} кВ/м. Частица в скрещенных полях движется прямолинейно. Найдите удельный заряд частицы (отношение заряда к массе).`,
        answers: [num(qm, 'Кл/кг')],
        hint: r`Прямолинейно ⇒ $v = E/B$. Разгон: $qU = \dfrac{mv^2}{2}$ ⇒ $\dfrac qm = \dfrac{v^2}{2U}$.`,
        steps: [
          r`Прямая траектория в скрещенных полях: $qE = qvB \Rightarrow v = \dfrac EB = \dfrac{${tex(EkV * 1e3)}}{${tex(B)}} = ${tex(v)}$ м/с.`,
          r`Эту скорость частица набрала в ускоряющем поле: $qU = \dfrac{mv^2}{2} \Rightarrow \dfrac qm = \dfrac{v^2}{2U}$.`,
          r`Вместе: $\dfrac qm = \dfrac{E^2}{2UB^2} = \dfrac{(${tex(EkV * 1e3)})^2}{2\cdot ${U}\cdot(${tex(B)})^2} = ${tex(qm)}$ Кл/кг.`,
        ],
      };
    },
  },

  // ───────────── Тема 9. Движение по окружности ─────────────
  {
    id: 'lor-momentum-B',
    topic: 9,
    kr: 3,
    title: 'Индукция по моменту импульса: $B = 2mU/L$',
    make(rng) {
      const m = rng.step(1, 9.9, 0.1) * 1e-26;
      const UkV = rng.int(1, 20);
      const BmT = rng.int(1, 20);
      const Lmom = round3((2 * m * UkV * 1e3) / (BmT * 1e-3));
      const B = bFromMomentum(m, UkV * 1e3, Lmom);
      return {
        text: `Заряженная частица массой ${txt(m, 2)} кг, ускоренная разностью потенциалов ${UkV} кВ, влетела в однородное магнитное поле и стала двигаться по дуге окружности, имея момент импульса ${txt(Lmom)} кг·м²/с. Найдите индукцию магнитного поля.`,
        answers: [num(B * 1e3, 'мТл')],
        hint: r`Три формулы: $qU = \dfrac{mv^2}{2}$, $R = \dfrac{mv}{qB}$, $L = mvR$. Подставь и заряд сократится: $B = \dfrac{2mU}{L}$.`,
        steps: [
          r`Разгон: $qU = \dfrac{mv^2}{2} \Rightarrow mv^2 = 2qU$.`,
          r`Движение по окружности: $\dfrac{mv^2}{R} = qvB \Rightarrow R = \dfrac{mv}{qB}$.`,
          r`Момент импульса: $L = mvR = \dfrac{m^2v^2}{qB} = \dfrac{m\cdot 2qU}{qB} = \dfrac{2mU}{B}$ — заряд сократился.`,
          r`$B = \dfrac{2mU}{L} = \dfrac{2\cdot ${tex(m, 2)}\cdot ${tex(UkV * 1e3)}}{${tex(Lmom)}} = ${tex(B)}$ Тл $= ${tex(B * 1e3)}$ мТл.`,
        ],
      };
    },
  },
  {
    id: 'lor-radius-ratio',
    topic: 9,
    kr: 3,
    title: 'Отношение радиусов частиц, ускоренных одним $U$',
    make(rng) {
      const pair = rng.pick([
        { a: 'протона', b: 'электрона', mRatio: 1836, qRatio: 1, intro: 'Протон и электрон', extra: ' Масса протона в 1836 раз больше массы электрона.' },
        { a: 'ядра гелия (α-частицы)', b: 'протона (ядра водорода)', mRatio: 4, qRatio: 2, intro: 'Ядро гелия ⁴He (α-частица) и протон', extra: ' Масса α-частицы в 4 раза больше массы протона, заряд — в 2 раза больше.' },
        { a: 'дейтрона', b: 'протона', mRatio: 2, qRatio: 1, intro: 'Дейтрон и протон', extra: ' Масса дейтрона в 2 раза больше массы протона, заряды одинаковы.' },
        { a: 'иона ⁴He⁺', b: 'протона', mRatio: 4, qRatio: 1, intro: 'Однократно ионизированный атом гелия ⁴He⁺ и протон', extra: ' Масса иона в 4 раза больше массы протона, заряды одинаковы.' },
      ]);
      const ratio = radiusRatio(pair.mRatio, pair.qRatio, 1, 1);
      return {
        text: `${pair.intro}, ускоренные одинаковой разностью потенциалов, влетают в однородное магнитное поле перпендикулярно линиям индукции и движутся по окружностям. Найдите, во сколько раз радиус окружности ${pair.a} больше радиуса окружности ${pair.b}.${pair.extra}`,
        answers: [num(ratio, '')],
        hint: r`$R = \dfrac{mv}{qB}$, $v = \sqrt{\dfrac{2qU}{m}}$ ⇒ $R = \dfrac1B\sqrt{\dfrac{2mU}{q}} \propto \sqrt{\dfrac mq}$.`,
        steps: [
          r`Скорость после разгона: $qU = \dfrac{mv^2}{2} \Rightarrow v = \sqrt{\dfrac{2qU}{m}}$.`,
          r`Радиус: $R = \dfrac{mv}{qB} = \dfrac{m}{qB}\sqrt{\dfrac{2qU}{m}} = \dfrac1B\sqrt{\dfrac{2mU}{q}}$.`,
          r`$U$ и $B$ общие, поэтому $\dfrac{R_1}{R_2} = \sqrt{\dfrac{m_1}{m_2}\cdot\dfrac{q_2}{q_1}} = \sqrt{\dfrac{${pair.mRatio}}{${pair.qRatio}}} = ${tex(ratio)}$.`,
        ],
      };
    },
  },
  {
    id: 'lor-period-from-U',
    topic: 9,
    kr: 3,
    title: 'Период обращения частицы, ускоренной напряжением $U$',
    make(rng) {
      const p = retry(
        rng,
        (g) => ({ UkV: g.pick([1, 2, 5, 10, 20, 40, 50]), v: g.int(1, 9) * 1e6, BmT: g.pick([1, 2, 3.14, 5, 6.28, 10, 20]) }),
        (p) => {
          const qm = p.v ** 2 / (2 * p.UkV * 1e3);
          return qm > 1e6 && qm < 2e11;
        },
      );
      const U = p.UkV * 1e3;
      const B = p.BmT * 1e-3;
      const qm = specificChargeFromSpeed(p.v, U);
      const T = larmorPeriod(qm, B);
      return {
        text: `Заряженная частица прошла ускоряющую разность потенциалов ${p.UkV} кВ и влетела в однородное магнитное поле с индукцией ${txt(p.BmT)} мТл со скоростью ${txt(p.v)} м/с и стала двигаться по дуге окружности. Найдите период вращения частицы в магнитном поле.`,
        answers: [num(T, 'с')],
        hint: r`Удельный заряд из разгона: $\dfrac qm = \dfrac{v^2}{2U}$. Период: $T = \dfrac{2\pi m}{qB} = \dfrac{2\pi}{B\cdot q/m}$.`,
        steps: [
          r`Разгон: $qU = \dfrac{mv^2}{2} \Rightarrow \dfrac qm = \dfrac{v^2}{2U} = \dfrac{(${tex(p.v)})^2}{2\cdot ${tex(U)}} = ${tex(qm)}$ Кл/кг.`,
          r`Период обращения: $T = \dfrac{2\pi R}{v} = \dfrac{2\pi m}{qB}$ (от скорости не зависит).`,
          r`$T = \dfrac{2\pi}{B\cdot q/m} = \dfrac{2\pi}{${tex(B)}\cdot ${tex(qm)}} = ${tex(T)}$ с.`,
        ],
      };
    },
  },
  {
    id: 'lor-specific-charge-radius',
    topic: 9,
    kr: 3,
    title: 'Удельный заряд по радиусу дуги: $q/m = 2U/(B^2R^2)$',
    make(rng) {
      const UkV = rng.pick([1, 2, 5, 10, 20]);
      const B = rng.pick([0.05, 0.1, 0.2, 0.5]);
      const qm0 = rng.pick([1, 2, 4, 5]) * 10 ** rng.int(6, 8);
      const Rcm = round3(Math.sqrt((2 * UkV * 1e3) / (qm0 * B * B)) * 100);
      const R = Rcm / 100;
      const qm = specificChargeFromRadius(UkV * 1e3, B, R);
      return {
        text: `Найдите удельный заряд (отношение заряда к массе) частицы, если она, ускоренная разностью потенциалов ${UkV} кВ, влетев в однородное магнитное поле с индукцией ${txt(B)} Тл, стала двигаться по дуге окружности радиусом ${txt(Rcm)} см.`,
        answers: [num(qm, 'Кл/кг')],
        hint: r`$R = \dfrac{mv}{qB}$ и $qU = \dfrac{mv^2}{2}$. Исключи $v$: $\dfrac qm = \dfrac{2U}{B^2R^2}$.`,
        steps: [
          r`Из радиуса: $v = \dfrac{qBR}{m}$. Подставляем в $qU = \dfrac{mv^2}{2}$: $qU = \dfrac{m}{2}\cdot\dfrac{q^2B^2R^2}{m^2}$.`,
          r`Сокращаем: $\dfrac qm = \dfrac{2U}{B^2R^2} = \dfrac{2\cdot ${tex(UkV * 1e3)}}{${tex(B)}^2\cdot ${tex(R)}^2} = ${tex(qm)}$ Кл/кг.`,
        ],
      };
    },
  },

  // ───────────── Тема 9. Поле прямого тока ─────────────
  {
    id: 'lor-electron-near-wire',
    topic: 9,
    kr: 3,
    title: 'Сила на электрон, летящий вдоль провода с током',
    make(rng) {
      const U = rng.int(1, 20) * 50;
      const rMm = rng.int(1, 10);
      const I = rng.int(1, 20);
      const v = speedAfterAcceleration(E_CHARGE / M_E, U);
      const B = wireField(I, rMm * 1e-3);
      const F = E_CHARGE * v * B;
      return {
        text: `Электрон, ускоренный разностью потенциалов ${U} В, в некоторый момент времени движется параллельно прямолинейному длинному проводу на расстоянии ${rMm} мм от него. Найдите силу, которая в этот момент действует на электрон, если по проводу течёт ток ${I} А.`,
        answers: [num(F, 'Н')],
        hint: r`$v = \sqrt{2eU/m_e}$, поле провода $B = \dfrac{\mu_0I}{2\pi r}$, сила Лоренца $F = evB$ (скорость ⊥ линиям $B$).`,
        steps: [
          r`Скорость после разгона: $eU = \dfrac{m_ev^2}{2} \Rightarrow v = \sqrt{\dfrac{2eU}{m_e}} = \sqrt{\dfrac{2\cdot1{,}6\cdot10^{-19}\cdot ${U}}{9{,}1\cdot10^{-31}}} = ${tex(v)}$ м/с.`,
          r`Поле провода на расстоянии $r$: $B = \dfrac{\mu_0I}{2\pi r} = \dfrac{4\pi\cdot10^{-7}\cdot ${I}}{2\pi\cdot ${tex(rMm * 1e-3)}} = ${tex(B)}$ Тл.`,
          r`Линии $B$ — окружности вокруг провода, а электрон летит вдоль провода, так что $\vec v \perp \vec B$, $\sin\alpha = 1$.`,
          r`$F = evB = 1{,}6\cdot10^{-19}\cdot ${tex(v)}\cdot ${tex(B)} = ${tex(F)}$ Н.`,
        ],
      };
    },
  },
  {
    id: 'wires-zero-point',
    topic: 9,
    kr: 3,
    title: 'Два провода: на каком участке $B = 0$',
    make(rng) {
      const opposite = rng.next() < 0.6;
      const k = rng.pick([2, 3, 4, 5]);
      const bigFirst = rng.next() < 0.6;
      const d1: WireDir = rng.pick(['in', 'out'] as const);
      const d2: WireDir = opposite ? (d1 === 'in' ? 'out' : 'in') : d1;
      const relation = bigFirst ? `I₁ = ${k}I₂` : `I₂ = ${k}I₁`;
      // участок: a — слева от 1, b — между (ближе к 1), c — между (ближе к 2), d — справа от 2
      const smaller = bigFirst ? 2 : 1;
      const letters = ['a', 'b', 'c', 'd'];
      const I1 = bigFirst ? k : 1, I2 = bigFirst ? 1 : k;
      const answer = letters.indexOf(sectionOf(zeroFieldPoint(I1, I2, 1, opposite)!, 1));
      const withDistance = rng.next() < 0.4;
      const dCm = rng.int(3, 15) * 2;
      const x = opposite ? dCm / (k - 1) : dCm / (k + 1);
      const answers = [choice(answer, letters, 'Участок')];
      if (withDistance) answers.push(num(x, 'см', 'Расстояние от провода с меньшим током'));
      const steps = [
        r`Каждый ток создаёт поле $B = \dfrac{\mu_0 I}{2\pi r}$, линии — окружности вокруг провода (правило буравчика). $B = 0$ там, где поля двух токов **равны по модулю и противоположны по направлению**.`,
        opposite
          ? r`Токи противоположны. **Между** проводами поля обоих токов направлены в одну сторону (складываются) — там нуля нет. Снаружи поля противоположны — ноль ищем снаружи.`
          : r`Токи сонаправлены. **Снаружи** поля обоих токов направлены в одну сторону — там нуля нет. **Между** проводами поля противоположны — ноль там.`,
        opposite
          ? r`Чтобы $\dfrac{\mu_0 I_{бол}}{2\pi r_{бол}} = \dfrac{\mu_0 I_{мал}}{2\pi r_{мал}}$, к большему току надо быть дальше. Значит, точка лежит снаружи **со стороны меньшего тока** (за проводом ${smaller === 1 ? 'I₁' : 'I₂'}): участок **${letters[answer]}**.`
          : r`Чтобы поля сравнялись, к большему току надо быть дальше, т.е. точка **ближе к меньшему току** (${smaller === 1 ? 'I₁' : 'I₂'}): участок **${letters[answer]}**.`,
      ];
      if (withDistance) {
        steps.push(opposite
          ? r`Пусть $x$ — расстояние от меньшего тока (снаружи). Тогда до большего $d + x$: $\dfrac{I}{x} = \dfrac{${k}I}{d + x} \Rightarrow d + x = ${k}x \Rightarrow x = \dfrac{d}{${k - 1}} = \dfrac{${dCm}}{${k - 1}} = ${tex(x)}$ см.`
          : r`Пусть $x$ — расстояние от меньшего тока (между проводами). Тогда до большего $d - x$: $\dfrac{I}{x} = \dfrac{${k}I}{d - x} \Rightarrow d - x = ${k}x \Rightarrow x = \dfrac{d}{${k + 1}} = \dfrac{${dCm}}{${k + 1}} = ${tex(x)}$ см.`);
      }
      return {
        text: `На рисунке изображены сечения двух параллельных прямолинейных длинных проводников с ${opposite ? 'противоположно' : 'одинаково'} направленными токами, причём ${relation}.${withDistance ? ` Расстояние между проводниками ${dCm} см.` : ''} На каком участке прямой, соединяющей проводники, находится точка, в которой индукция магнитного поля равна нулю?${withDistance ? ' На каком расстоянии от провода с меньшим током она находится?' : ''}`,
        figure: { type: 'wires', dir1: d1, dir2: d2 },
        answers,
        hint: opposite
          ? r`Противоположные токи: между проводами поля складываются, ноль — **снаружи, со стороны меньшего тока**.`
          : r`Сонаправленные токи: снаружи поля складываются, ноль — **между проводами, ближе к меньшему току**.`,
        steps,
      };
    },
  },
  {
    id: 'lor-direction-near-wire',
    topic: 9,
    kr: 3,
    title: 'Направление силы Лоренца на заряд у провода с током',
    make(rng) {
      const positive = rng.next() < 0.4;
      const sameDir = rng.next() < 0.5;
      const options = ['к проводу', 'от провода', 'вдоль провода', 'сила равна нулю'];
      // положительный заряд по току — как сонаправленный ток: притяжение
      const toWire = lorentzNearWire(positive, sameDir) === 'к проводу';
      const answer = toWire ? 0 : 1;
      const q = positive ? 'положительный' : 'отрицательный';
      return {
        text: `Определите направление силы Лоренца, которая действует на ${q} заряд, движущийся близ прямолинейного проводника с током параллельно проводнику ${sameDir ? 'в направлении тока' : 'против направления тока'}.`,
        figure: { type: 'wireCharge', sign: positive ? '+' : '−', sameDir },
        answers: [choice(answer, options, 'Сила направлена')],
        hint: r`Найди направление $\vec B$ у заряда (буравчик), потом правило левой руки. Для отрицательного заряда сила — в обратную сторону.`,
        steps: [
          r`Ток на рисунке течёт вверх. По правилу буравчика справа от провода линии $\vec B$ уходят **от нас** (⊗).`,
          r`Правило левой руки для **положительного** заряда: $\vec B$ входит в ладонь (ладонь к нам), четыре пальца — по скорости. ${sameDir ? 'Скорость вверх ⇒ большой палец показывает влево — **к проводу**.' : 'Скорость вниз ⇒ большой палец показывает вправо — **от провода**.'}`,
          positive
            ? r`Заряд положительный, так что ответ — **${options[answer]}**.`
            : r`Заряд **отрицательный** — сила направлена наоборот: **${options[answer]}**.`,
          r`Проверка через токи: движущийся заряд — это маленький ток. Сонаправленные токи притягиваются, противоположные — отталкиваются. ${positive ? '' : 'Отрицательный заряд, летящий по току, — это ток против основного тока. '}`,
        ],
      };
    },
  },
];
