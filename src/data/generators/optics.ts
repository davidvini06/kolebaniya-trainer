/** Шаблоны: интерференция (тема 6), дифракция (7), поляризация (8). */
import { safeAcos, safeAsin, toDeg, toRad } from '../../lib/constants';
import { tex, txt } from '../../lib/format';
import { type GeneratorTemplate, angleDeg, num, r, retry, round3 } from './common';

const ORDINAL: Record<number, string> = {
  1: 'первого', 2: 'второго', 3: 'третьего', 4: 'четвёртого', 5: 'пятого', 6: 'шестого', 7: 'седьмого',
  8: 'восьмого', 9: 'девятого', 10: 'десятого', 11: 'одиннадцатого', 12: 'двенадцатого', 13: 'тринадцатого',
  14: 'четырнадцатого', 15: 'пятнадцатого',
};

const NICE_ANGLES = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75];

export const OPTICS_TEMPLATES: GeneratorTemplate[] = [
  // ───────────── Тема 6. Интерференция ─────────────
  {
    id: 'int-young',
    topic: 6,
    title: 'Опыт Юнга: $\\lambda$, $x_m$, ширина полосы',
    make(rng) {
      const dMm = rng.step(0.5, 3, 0.1);
      const L = rng.step(1, 5, 0.5);
      const lamNm = rng.int(40, 70) * 10;
      const m = rng.int(1, 6);
      const width = (L * lamNm * 1e-9) / (dMm * 1e-3); // м
      const variant = rng.pick(['lambda', 'x', 'width'] as const);
      if (variant === 'lambda') {
        const xMm = round3(m * width * 1e3);
        const lam = (xMm * 1e-3 * dMm * 1e-3) / (m * L);
        return {
          text: `В опыте Юнга расстояние между щелями ${txt(dMm)} мм, расстояние до экрана ${txt(L)} м. Максимум ${ORDINAL[m]} порядка находится на расстоянии ${txt(xMm)} мм от центра картины. Найдите длину волны.`,
          answers: [num(lam * 1e9, 'нм')],
          hint: r`$x_m = \dfrac{mL\lambda}{d}$.`,
          steps: [r`$\lambda = \dfrac{x_md}{mL} = \dfrac{${tex(xMm * 1e-3)}\cdot ${tex(dMm * 1e-3)}}{${m}\cdot ${tex(L)}} = ${tex(lam)}$ м $= ${tex(lam * 1e9)}$ нм.`],
        };
      }
      if (variant === 'x') {
        const x = m * width;
        return {
          text: `В опыте Юнга щели находятся на расстоянии ${txt(dMm)} мм друг от друга, экран — в ${txt(L)} м от щелей, длина волны ${lamNm} нм. Найдите расстояние от центра картины до максимума ${ORDINAL[m]} порядка.`,
          answers: [num(x * 1e3, 'мм')],
          hint: r`$x_m = \dfrac{mL\lambda}{d}$.`,
          steps: [r`$x_{${m}} = \dfrac{${m}\cdot ${tex(L)}\cdot ${lamNm}\cdot10^{-9}}{${tex(dMm * 1e-3)}} = ${tex(x)}$ м $= ${tex(x * 1e3)}$ мм.`],
        };
      }
      return {
        text: `В опыте Юнга расстояние между щелями ${txt(dMm)} мм, расстояние до экрана ${txt(L)} м, длина волны ${lamNm} нм. Найдите ширину интерференционной полосы.`,
        answers: [num(width * 1e3, 'мм')],
        hint: r`Ширина полосы — расстояние между соседними максимумами: $\Delta x = \dfrac{L\lambda}{d}$.`,
        steps: [r`$\Delta x = \dfrac{${tex(L)}\cdot ${lamNm}\cdot10^{-9}}{${tex(dMm * 1e-3)}} = ${tex(width)}$ м $= ${tex(width * 1e3)}$ мм.`],
      };
    },
  },
  {
    id: 'int-plate-in-beam',
    topic: 6,
    title: 'Плёнка на пути одного из лучей',
    make(rng) {
      const lam = rng.step(0.4, 0.7, 0.01); // мкм
      const n = rng.pick([1.33, 1.4, 1.5, 1.6, 1.7]);
      if (rng.next() < 0.5) {
        const h = lam / (2 * (n - 1));
        return {
          text: `Два когерентных источника света с длиной волны ${txt(lam)} мкм дают интерференционную картину. На пути одного из лучей перпендикулярно ему поставили плёнку с показателем преломления ${txt(n)}, и картина сменилась на противоположную. Найдите минимальную толщину плёнки.`,
          answers: [num(h, 'мкм')],
          hint: r`Плёнка добавляет разность хода $(n-1)h$; «противоположная картина» — добавка $\lambda/2$.`,
          steps: [r`$(n-1)h = \dfrac\lambda2 \Rightarrow h = \dfrac{${tex(lam)}}{2\cdot ${tex(n - 1)}} = ${tex(h)}$ мкм.`],
        };
      }
      const k = rng.int(1, 10);
      const h = (k * lam) / (n - 1);
      return {
        text: `На пути одного из интерферирующих лучей (λ = ${txt(lam)} мкм) поставили тонкую пластинку с показателем преломления ${txt(n)}. Картина сместилась на ${k} полос. Найдите толщину пластинки.`,
        answers: [num(h, 'мкм')],
        hint: r`Сдвиг на $k$ полос — разность хода $(n-1)h = k\lambda$.`,
        steps: [r`$h = \dfrac{k\lambda}{n-1} = \dfrac{${k}\cdot ${tex(lam)}}{${tex(n - 1)}} = ${tex(h)}$ мкм.`],
      };
    },
  },
  {
    id: 'int-film-min-thickness',
    topic: 6,
    title: 'Минимальная толщина плёнки для максимума/минимума отражения',
    make(rng) {
      const n = rng.step(1.2, 1.8, 0.05);
      const lamNm = rng.int(40, 70) * 10;
      const i = rng.pick([0, 0, 30, 45, 60]);
      const wantMax = rng.next() < 0.5;
      const root = Math.sqrt(n ** 2 - Math.sin(toRad(i)) ** 2);
      const d = wantMax ? lamNm / (4 * root) : lamNm / (2 * root);
      const incidence = i === 0 ? 'падает нормально' : `падает под углом ${i}°`;
      const what = wantMax ? 'максимально усилен' : 'максимально ослаблен';
      return {
        text: `Свет с длиной волны ${lamNm} нм ${incidence} на плёнку с показателем преломления ${txt(n)}, находящуюся в воздухе. Найдите минимальную (ненулевую) толщину плёнки, при которой отражённый свет ${what}.`,
        answers: [num(d, 'нм')],
        hint: r`$\Delta = 2d\sqrt{n^2 - \sin^2 i} - \dfrac\lambda2$. Максимум: $\Delta = m\lambda$, минимум: $\Delta = (2m+1)\dfrac\lambda2$.`,
        steps: [
          i === 0
            ? r`При нормальном падении $\sqrt{n^2 - \sin^2 i} = n = ${tex(n)}$.`
            : r`$\sqrt{n^2 - \sin^2 ${i}^\circ} = ${tex(root, 4)}$.`,
          wantMax
            ? r`Максимум: $2d\sqrt{\dots} = \left(m + \tfrac12\right)\lambda$, при $m = 0$: $d = \dfrac{\lambda}{4\sqrt{\dots}}$.`
            : r`Минимум: $2d\sqrt{\dots} = m\lambda$, наименьшее ненулевое при $m = 1$: $d = \dfrac{\lambda}{2\sqrt{\dots}}$.`,
          r`$d = \dfrac{${lamNm}}{${wantMax ? 4 : 2}\cdot ${tex(root, 4)}} = ${tex(d)}$ нм.`,
        ],
      };
    },
  },
  {
    id: 'int-newton-radius',
    topic: 6,
    title: 'Радиус кривизны линзы по кольцам Ньютона',
    make(rng) {
      const R0 = rng.step(0.5, 10, 0.5);
      const lamNm = rng.int(40, 70) * 10;
      const m = rng.int(2, 15);
      const dark = rng.next() < 0.6;
      const factor = dark ? m : m - 0.5;
      const rMm = round3(Math.sqrt(factor * R0 * lamNm * 1e-9) * 1e3);
      const R = (rMm * 1e-3) ** 2 / (factor * lamNm * 1e-9);
      return {
        text: `Плосковыпуклая линза лежит выпуклой стороной на стеклянной пластинке. В отражённом свете (λ = ${lamNm} нм) радиус ${ORDINAL[m]} ${dark ? 'тёмного' : 'светлого'} кольца равен ${txt(rMm)} мм${dark ? ' (центральное тёмное пятно не считается)' : ''}. Найдите радиус кривизны линзы.`,
        answers: [num(R, 'м')],
        hint: dark
          ? r`Тёмные кольца в отражённом свете: $r_m = \sqrt{mR\lambda}$.`
          : r`Светлые кольца в отражённом свете: $r_m = \sqrt{\left(m - \tfrac12\right)R\lambda}$.`,
        steps: [
          dark ? r`$r_m^2 = mR\lambda \Rightarrow R = \dfrac{r_m^2}{m\lambda}$.` : r`$r_m^2 = \left(m - \tfrac12\right)R\lambda \Rightarrow R = \dfrac{r_m^2}{(m - 1/2)\lambda}$.`,
          r`$R = \dfrac{(${tex(rMm * 1e-3)})^2}{${tex(factor)}\cdot ${lamNm}\cdot10^{-9}} = ${tex(R)}$ м.`,
        ],
      };
    },
  },
  {
    id: 'int-newton-spacing',
    topic: 6,
    title: 'Расстояние между кольцами Ньютона',
    make(rng) {
      const a = rng.int(1, 4);
      const b = rng.int(a + 2, 20);
      const D = rng.step(0.2, 2, 0.1);
      const unit = D / (Math.sqrt(a + 1) - Math.sqrt(a));
      const result = unit * (Math.sqrt(b + 1) - Math.sqrt(b));
      return {
        text: `Расстояние между ${a + 1}-м и ${a}-м тёмными кольцами Ньютона в отражённом свете ${txt(D)} мм. Найдите расстояние между ${b + 1}-м и ${b}-м тёмными кольцами.`,
        answers: [num(result, 'мм')],
        hint: r`$r_m = \sqrt{mR\lambda}$, поэтому $r_{m+1} - r_m = \sqrt{R\lambda}\left(\sqrt{m+1} - \sqrt m\right)$.`,
        steps: [
          r`$\sqrt{R\lambda} = \dfrac{${tex(D)}}{\sqrt{${a + 1}} - \sqrt{${a}}} = ${tex(unit)}$ мм.`,
          r`$r_{${b + 1}} - r_{${b}} = ${tex(unit)}\left(\sqrt{${b + 1}} - \sqrt{${b}}\right) = ${tex(result)}$ мм.`,
        ],
      };
    },
  },

  // ───────────── Тема 7. Дифракция ─────────────
  {
    id: 'diff-count-maxima',
    topic: 7,
    title: '$m_{max}$ и общее число максимумов',
    make(rng) {
      if (rng.next() < 0.5) {
        const ratio = retry(rng, (g) => g.step(2.1, 9.9, 0.1), (x) => Math.abs(x - Math.round(x)) > 0.05);
        const m = Math.floor(ratio);
        return {
          text: `Монохроматический свет падает нормально на дифракционную решётку, период которой в ${txt(ratio)} раза больше длины волны. Найдите наибольший порядок максимума и общее число максимумов.`,
          answers: [num(m, '', 'm_max'), num(2 * m + 1, '', 'всего максимумов')],
          hint: r`$d\sin\theta = m\lambda$, $\sin\theta < 1 \Rightarrow m < d/\lambda$. Всего $2m_{max} + 1$.`,
          steps: [r`$m_{max} = \lfloor ${tex(ratio)}\rfloor = ${m}$; всего $2\cdot ${m} + 1 = ${2 * m + 1}$.`],
        };
      }
      const p = retry(
        rng,
        (g) => ({ lines: g.pick([100, 200, 250, 300, 400, 500, 600]), lamNm: g.int(40, 70) * 10 }),
        (p) => {
          const ratio = 1e6 / p.lines / p.lamNm;
          return ratio > 1.2 && Math.abs(ratio - Math.round(ratio)) > 0.02;
        },
      );
      const dUm = 1000 / p.lines;
      const ratio = (dUm * 1000) / p.lamNm;
      const m = Math.floor(ratio);
      return {
        text: `Решётка имеет ${p.lines} штрихов на 1 мм. На неё нормально падает свет с длиной волны ${p.lamNm} нм. Найдите наибольший порядок максимума и общее число максимумов.`,
        answers: [num(m, '', 'm_max'), num(2 * m + 1, '', 'всего максимумов')],
        hint: r`$d = 1/N_0$, $m_{max} = \lfloor d/\lambda\rfloor$.`,
        steps: [
          r`$d = \dfrac{1\ \text{мм}}{${p.lines}} = ${tex(dUm)}$ мкм, $\dfrac{d}{\lambda} = ${tex(ratio)}$.`,
          r`$m_{max} = ${m}$, всего $2m_{max} + 1 = ${2 * m + 1}$.`,
        ],
      };
    },
  },
  {
    id: 'diff-angle-highest-order',
    topic: 7,
    title: 'Угол максимума наибольшего порядка',
    make(rng) {
      const ratio = retry(rng, (g) => g.step(1.5, 8, 0.01), (x) => x - Math.floor(x) > 0.05);
      const m = Math.floor(ratio);
      const th = toDeg(safeAsin(m / ratio));
      return {
        text: `Период дифракционной решётки в ${txt(ratio)} раза больше длины волны падающего нормально света. Под каким углом наблюдается максимум наибольшего порядка?`,
        answers: [angleDeg(th)],
        hint: r`$m_{max} = \lfloor d/\lambda\rfloor$, $\sin\theta = m_{max}\lambda/d$.`,
        steps: [r`$m_{max} = ${m}$, $\sin\theta = \dfrac{${m}}{${tex(ratio)}} = ${tex(m / ratio)}$, $\theta = ${tex(th)}^\circ$.`],
      };
    },
  },
  {
    id: 'diff-symmetric-maxima',
    topic: 7,
    title: 'Угол между симметричными максимумами',
    make(rng) {
      const p = retry(
        rng,
        (g) => ({ ratio: g.step(2, 10, 0.5), m: g.int(1, 5) }),
        (p) => p.m / p.ratio < 0.97,
      );
      const th = toDeg(safeAsin(p.m / p.ratio));
      return {
        text: `Период дифракционной решётки в ${txt(p.ratio)} раза больше длины волны. Найдите угол между симметричными максимумами ${ORDINAL[p.m]} порядка.`,
        answers: [angleDeg(2 * th)],
        hint: r`$\sin\theta_m = m\lambda/d$; искомый угол $2\theta_m$.`,
        steps: [r`$\sin\theta_{${p.m}} = \dfrac{${p.m}}{${tex(p.ratio)}} = ${tex(p.m / p.ratio)}$, $\theta = ${tex(th)}^\circ$, угол между максимумами $${tex(2 * th)}^\circ$.`],
      };
    },
  },
  {
    id: 'diff-lines-per-cm',
    topic: 7,
    title: 'Число штрихов на 1 см',
    make(rng) {
      const lamNm = rng.int(40, 70) * 10;
      const m = rng.int(1, 3);
      const th = rng.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60]);
      const d = (m * lamNm * 1e-9) / Math.sin(toRad(th));
      const N = 1e-2 / d;
      return {
        text: `Свет с длиной волны ${lamNm} нм падает нормально на решётку; максимум ${ORDINAL[m]} порядка виден под углом ${th}°. Сколько штрихов приходится на 1 см решётки?`,
        answers: [num(N, 'штрихов/см')],
        hint: r`$d = \dfrac{m\lambda}{\sin\theta}$, $N = \dfrac{1\ \text{см}}{d}$.`,
        steps: [r`$d = \dfrac{${m}\cdot ${lamNm}\cdot10^{-9}}{\sin ${th}^\circ} = ${tex(d)}$ м, $N = \dfrac{10^{-2}}{d} = ${tex(N)}$.`],
      };
    },
  },
  {
    id: 'diff-angle-from-angle',
    topic: 7,
    title: 'Угол $m$-го максимума по углу $k$-го',
    make(rng) {
      const p = retry(
        rng,
        (g) => ({ k: g.int(1, 4), m: g.int(1, 5), th: g.int(5, 45) }),
        (p) => p.k !== p.m && (p.m / p.k) * Math.sin(toRad(p.th)) < 0.97,
      );
      const s = (p.m / p.k) * Math.sin(toRad(p.th));
      const th = toDeg(safeAsin(s));
      return {
        text: `Максимум ${ORDINAL[p.k]} порядка в картине дифракции на решётке отклонён на ${p.th}°. На какой угол отклонён максимум ${ORDINAL[p.m]} порядка?`,
        answers: [angleDeg(th)],
        hint: r`$\dfrac{\sin\theta_m}{\sin\theta_k} = \dfrac mk$.`,
        steps: [r`$\sin\theta_{${p.m}} = \dfrac{${p.m}}{${p.k}}\sin ${p.th}^\circ = ${tex(s)}$, $\theta = ${tex(th)}^\circ$.`],
      };
    },
  },
  {
    id: 'diff-wavelength-ratio',
    topic: 7,
    title: 'Отношение длин волн по двум максимумам',
    make(rng) {
      const m1 = rng.int(1, 4);
      const m2 = rng.int(1, 4);
      const t1 = rng.pick(NICE_ANGLES);
      const t2 = rng.pick(NICE_ANGLES);
      const ratio = (Math.sin(toRad(t1)) / m1) / (Math.sin(toRad(t2)) / m2);
      return {
        text: r`На решётку нормально падает свет. Для $\lambda_1$ максимум ${ORDINAL[m1]} порядка виден под углом ${t1}°, для $\lambda_2$ максимум ${ORDINAL[m2]} порядка — под углом ${t2}°. Найдите $\lambda_1/\lambda_2$.`,
        answers: [num(ratio, '')],
        hint: r`$\lambda = \dfrac{d\sin\theta}{m}$; $d$ сокращается.`,
        steps: [r`$\dfrac{\lambda_1}{\lambda_2} = \dfrac{\sin ${t1}^\circ/${m1}}{\sin ${t2}^\circ/${m2}} = ${tex(ratio)}$.`],
      };
    },
  },
  {
    id: 'diff-spectra-overlap',
    topic: 7,
    title: 'Наложение спектров соседних порядков',
    make(rng) {
      const m = rng.int(2, 4);
      const violet = rng.pick([380, 390, 400, 410, 420]);
      const lam = ((m + 1) * violet) / m;
      return {
        text: `Решётку освещают белым светом. На какую длину волны в спектре ${ORDINAL[m]} порядка накладывается фиолетовая граница (λ = ${violet} нм) спектра ${ORDINAL[m + 1]} порядка?`,
        answers: [num(lam, 'нм')],
        hint: r`Одинаковые направления: $m\lambda = (m+1)\lambda_ф$.`,
        steps: [r`$${m}\lambda = ${m + 1}\cdot ${violet} \Rightarrow \lambda = ${tex(lam)}$ нм.`],
      };
    },
  },
  {
    id: 'diff-gap-highest',
    topic: 7,
    title: 'Наибольший порядок по углу между 1-м и 2-м максимумами',
    make(rng) {
      const p = retry(
        rng,
        (g) => g.int(5, 25),
        (gap) => {
          const s = Math.sin(Math.atan(Math.sin(toRad(gap)) / (2 - Math.cos(toRad(gap)))));
          return Math.floor(1 / s) * s < 0.98;
        },
      );
      const t1 = Math.atan(Math.sin(toRad(p)) / (2 - Math.cos(toRad(p))));
      const s = Math.sin(t1);
      const m = Math.floor(1 / s);
      const th = toDeg(safeAsin(m * s));
      return {
        text: `На решётку нормально падает монохроматический свет. Угол между направлениями на первый и второй максимумы ${p}°. Под каким углом наблюдается максимум наибольшего порядка?`,
        answers: [angleDeg(th)],
        hint: r`$\sin(\theta_1 + \Delta) = 2\sin\theta_1 \Rightarrow \operatorname{tg}\theta_1 = \dfrac{\sin\Delta}{2 - \cos\Delta}$; затем $d/\lambda = 1/\sin\theta_1$.`,
        steps: [
          r`$\operatorname{tg}\theta_1 = \dfrac{\sin ${p}^\circ}{2 - \cos ${p}^\circ} = ${tex(Math.tan(t1))}$, $\sin\theta_1 = \lambda/d = ${tex(s)}$.`,
          r`$d/\lambda = ${tex(1 / s)}$, $m_{max} = ${m}$, $\sin\theta = ${tex(m * s)}$, $\theta = ${tex(th)}^\circ$.`,
        ],
      };
    },
  },

  // ───────────── Тема 8. Поляризация ─────────────
  {
    id: 'pol-brewster-from-eps',
    topic: 8,
    title: 'Угол Брюстера по $\\varepsilon$',
    make(rng) {
      const eps = rng.pick([1.69, 2, 2.25, 2.56, 3, 4, 5, 6.25, 9]);
      const th = toDeg(Math.atan(Math.sqrt(eps)));
      return {
        text: `Найдите угол полной поляризации света, отражённого от границы воздуха с диэлектриком, диэлектрическая проницаемость которого ${txt(eps)}.`,
        answers: [angleDeg(th)],
        hint: r`$\operatorname{tg}\theta_Б = n = \sqrt\varepsilon$.`,
        steps: [r`$\operatorname{tg}\theta_Б = \sqrt{${tex(eps)}} = ${tex(Math.sqrt(eps))}$, $\theta_Б = ${tex(th)}^\circ$.`],
      };
    },
  },
  {
    id: 'pol-eps-from-angle',
    topic: 8,
    title: '$\\varepsilon$ по углу Брюстера (или его синусу)',
    make(rng) {
      const th = rng.int(50, 72);
      if (rng.next() < 0.5) {
        const eps = Math.tan(toRad(th)) ** 2;
        return {
          text: `Угол полной поляризации света, отражённого от границы воздуха с диэлектриком, равен ${th}°. Найдите диэлектрическую проницаемость диэлектрика.`,
          answers: [num(eps, '')],
          hint: r`$\varepsilon = n^2 = \operatorname{tg}^2\theta_Б$.`,
          steps: [r`$\varepsilon = \operatorname{tg}^2 ${th}^\circ = ${tex(Math.tan(toRad(th)), 4)}^2 = ${tex(eps)}$.`],
        };
      }
      const s = round3(Math.sin(toRad(th)));
      const eps = s ** 2 / (1 - s ** 2);
      return {
        text: `Синус угла полной поляризации света, отражённого от границы воздуха с диэлектриком, равен ${txt(s)}. Найдите диэлектрическую проницаемость диэлектрика.`,
        answers: [num(eps, '')],
        hint: r`$\varepsilon = \operatorname{tg}^2\theta_Б = \dfrac{\sin^2\theta_Б}{1 - \sin^2\theta_Б}$.`,
        steps: [r`$\varepsilon = \dfrac{${tex(s)}^2}{1 - ${tex(s)}^2} = ${tex(eps)}$.`],
      };
    },
  },
  {
    id: 'pol-tan-from-tir',
    topic: 8,
    title: '$\\operatorname{tg}\\theta_Б$ по углу полного внутреннего отражения',
    make(rng) {
      const c = rng.int(30, 60);
      const n = 1 / Math.sin(toRad(c));
      return {
        text: `Предельный угол полного внутреннего отражения для границы диэлектрика с воздухом ${c}°. Найдите тангенс угла полной поляризации при отражении от этой границы.`,
        answers: [num(n, '')],
        hint: r`$\sin\alpha_{пр} = 1/n$, $\operatorname{tg}\theta_Б = n$.`,
        steps: [r`$\operatorname{tg}\theta_Б = n = \dfrac{1}{\sin ${c}^\circ} = ${tex(n)}$.`],
      };
    },
  },
  {
    id: 'pol-sun-height',
    topic: 8,
    title: 'Высота Солнца для полной поляризации отражённых лучей',
    make(rng) {
      const medium = rng.pick([
        { name: 'воды', n: 1.33, given: 'показатель преломления 1,33' },
        { name: 'воды', n: Math.sqrt(3), given: 'диэлектрическую проницаемость для высокочастотного поля принять равной 3' },
        { name: 'стекла', n: 1.5, given: 'показатель преломления 1,5' },
        { name: 'льда', n: 1.31, given: 'показатель преломления 1,31' },
      ]);
      const thB = toDeg(Math.atan(medium.n));
      return {
        text: `Под каким углом к горизонту должно находиться Солнце, чтобы его лучи, отражённые от поверхности ${medium.name}, были полностью поляризованы? Для ${medium.name} ${medium.given}.`,
        answers: [angleDeg(90 - thB)],
        hint: r`Угол Брюстера отсчитывается от вертикали: $h = 90^\circ - \theta_Б$, $\operatorname{tg}\theta_Б = n$.`,
        steps: [r`$\theta_Б = \operatorname{arctg}${tex(medium.n)} = ${tex(thB)}^\circ$, $h = 90^\circ - \theta_Б = ${tex(90 - thB)}^\circ$.`],
      };
    },
  },
  {
    id: 'pol-absorbing-polaroid',
    topic: 8,
    title: 'Поляроид с поглощением',
    make(rng) {
      const k = rng.step(0.05, 0.4, 0.05);
      const ratio = 2 / (1 - k);
      if (rng.next() < 0.6) {
        return {
          text: `Естественный свет падает на поляроид с коэффициентом поглощения ${txt(k)}. Во сколько раз интенсивность падающего света больше интенсивности прошедшего?`,
          answers: [num(ratio, 'раз')],
          hint: r`$I = \tfrac12I_0(1-k)$.`,
          steps: [r`$\dfrac{I_0}{I} = \dfrac{2}{1-k} = \dfrac{2}{${tex(1 - k)}} = ${tex(ratio)}$.`],
        };
      }
      const pct = round3(50 * (1 - k));
      const kAns = 1 - pct / 50;
      return {
        text: `Через поляроид проходит ${txt(pct)} % падающего на него естественного света. Найдите коэффициент поглощения поляроида.`,
        answers: [num(kAns, '')],
        hint: r`$\dfrac{I}{I_0} = \tfrac12(1-k)$.`,
        steps: [r`$${tex(pct / 100)} = \tfrac12(1-k) \Rightarrow k = 1 - ${tex(pct / 50)} = ${tex(kAns)}$.`],
      };
    },
  },
  {
    id: 'pol-two-polaroids',
    topic: 8,
    title: 'Два поляроида (идеальные и с поглощением), прямая и обратная задачи',
    make(rng) {
      const a = rng.pick([20, 30, 37, 40, 45, 50, 53, 60, 70]);
      const k = rng.pick([0, 0, 0.1, 0.2, 0.25]);
      const kWords = k === 0 ? 'Поглощением в поляроидах пренебречь.' : `Каждый поляроид поглощает долю ${txt(k)} падающего на него света.`;
      const out = 0.5 * (1 - k) ** 2 * Math.cos(toRad(a)) ** 2;
      if (rng.next() < 0.5) {
        return {
          text: `Естественный свет проходит через два поляроида, угол между плоскостями пропускания ${a}°. ${kWords} Во сколько раз ослабляется интенсивность?`,
          answers: [num(1 / out, 'раз')],
          hint: r`$I = \tfrac12I_0(1-k)^2\cos^2\alpha$ (закон Малюса для второго поляроида).`,
          steps: [r`$\dfrac{I}{I_0} = \tfrac12\cdot ${tex((1 - k) ** 2)}\cdot\cos^2 ${a}^\circ = ${tex(out)}$, ослабление в $${tex(1 / out)}$ раз.`],
        };
      }
      const ratio = round3(1 / out);
      const cos2 = 2 / ((1 - k) ** 2 * ratio);
      const ang = toDeg(safeAcos(Math.sqrt(cos2)));
      return {
        text: `После прохождения двух поляроидов интенсивность естественного света уменьшилась в ${txt(ratio)} раза. ${kWords} Найдите угол между плоскостями пропускания поляроидов.`,
        answers: [angleDeg(ang)],
        hint: r`$\dfrac{I_0}{I} = \dfrac{2}{(1-k)^2\cos^2\alpha}$ — выразите $\cos^2\alpha$.`,
        steps: [r`$\cos^2\alpha = \dfrac{2}{(1-k)^2\cdot ${tex(ratio)}} = ${tex(cos2)}$, $\alpha = ${tex(ang)}^\circ$.`],
      };
    },
  },
  {
    id: 'pol-three-polaroids',
    topic: 8,
    title: 'Три поляроида',
    make(rng) {
      const a1 = rng.pick([15, 20, 30, 40, 45, 60]);
      const a2 = rng.pick([15, 20, 30, 40, 45, 60]);
      const k = rng.pick([0, 0, 0.1, 0.2]);
      const t = 1 - k;
      const out = 0.5 * t ** 3 * Math.cos(toRad(a1)) ** 2 * Math.cos(toRad(a2)) ** 2;
      const kWords = k === 0 ? 'Поглощением пренебречь.' : `Каждый поляроид поглощает долю ${txt(k)} падающего на него света.`;
      return {
        text: `Естественный свет проходит через три поляроида. Плоскость пропускания второго повёрнута на ${a1}° относительно первого, третьего — на ${a2}° относительно второго. ${kWords} Во сколько раз ослабляется интенсивность?`,
        answers: [num(1 / out, 'раз')],
        hint: r`$I = \tfrac12I_0(1-k)^3\cos^2\alpha_1\cos^2\alpha_2$.`,
        steps: [r`$\dfrac{I}{I_0} = \tfrac12\cdot ${tex(t ** 3, 4)}\cdot\cos^2 ${a1}^\circ\cdot\cos^2 ${a2}^\circ = ${tex(out, 4)}$, ослабление в $${tex(1 / out)}$ раз.`],
      };
    },
  },
  {
    id: 'pol-four-polaroids',
    topic: 8,
    title: 'Четыре поляроида, каждый повёрнут на угол $\\alpha$',
    make(rng) {
      const a = rng.pick([10, 15, 20, 25, 30]);
      const pct = rng.pick([50, 45, 40, 35]);
      const first = pct / 100;
      const t = first / 0.5;
      const out = first * (t * Math.cos(toRad(a)) ** 2) ** 3;
      const pWords = pct === 50 ? 'Поляроиды идеальные.' : `Каждый поляроид пропускает ${pct} % естественного света.`;
      return {
        text: `На пути естественного света стоят четыре поляроида; плоскость пропускания каждого повёрнута на ${a}° относительно предыдущего. ${pWords} Во сколько раз уменьшится интенсивность?`,
        answers: [num(1 / out, 'раз')],
        hint: r`Первый пропускает долю $p$ естественного света, $1-k = 2p$; каждый следующий — $(1-k)\cos^2\alpha$.`,
        steps: [
          r`$1 - k = 2\cdot ${tex(first)} = ${tex(t)}$.`,
          r`$\dfrac{I}{I_0} = ${tex(first)}\cdot\left(${tex(t)}\cos^2 ${a}^\circ\right)^3 = ${tex(out, 4)}$, ослабление в $${tex(1 / out)}$ раз.`,
        ],
      };
    },
  },
  {
    id: 'pol-angle-from-fractions',
    topic: 8,
    title: 'Угол по доле света через один и два поляроида',
    make(rng) {
      const a = rng.pick([30, 40, 45, 50, 60]);
      const p1 = rng.pick([0.35, 0.4, 0.45]);
      const t = p1 / 0.5;
      const p2 = round3(p1 * t * Math.cos(toRad(a)) ** 2 * 100); // %
      const cos2 = p2 / 100 / (p1 * t);
      const ang = toDeg(safeAcos(Math.sqrt(cos2)));
      return {
        text: `Через один поляроид проходит ${txt(p1 * 100)} % естественного света, а через два таких поляроида — ${txt(p2)} %. Найдите угол между плоскостями пропускания поляроидов.`,
        answers: [angleDeg(ang)],
        hint: r`Один: $p_1 = \tfrac12(1-k)$. Два: $p_2 = p_1(1-k)\cos^2\alpha$.`,
        steps: [
          r`$1 - k = 2p_1 = ${tex(t)}$.`,
          r`$\cos^2\alpha = \dfrac{p_2}{p_1(1-k)} = \dfrac{${tex(p2 / 100)}}{${tex(p1)}\cdot ${tex(t)}} = ${tex(cos2)}$, $\alpha = ${tex(ang)}^\circ$.`,
        ],
      };
    },
  },
];
