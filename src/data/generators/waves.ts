/** Шаблоны: механические волны (тема 4) и электромагнитные волны (тема 5). */
import { C, EPS0, Z0, toRad } from '../../lib/constants';
import { tex, txt } from '../../lib/format';
import { type GeneratorTemplate, PI, angleRad, num, r, retry, round3 } from './common';

export const WAVE_TEMPLATES: GeneratorTemplate[] = [
  // ───────────── Тема 4. Механические волны ─────────────
  {
    id: 'wave-v-lambda-nu',
    topic: 4,
    title: '$v = \\lambda\\nu$',
    make(rng) {
      const nu = rng.int(1, 40) * 50; // Гц
      const lam = rng.step(0.1, 3, 0.05); // м
      const v = lam * nu;
      const unknown = rng.pick(['v', 'lambda', 'nu'] as const);
      if (unknown === 'v') {
        return {
          text: `Звуковая волна частотой ${nu} Гц имеет длину ${txt(lam)} м. Найдите скорость волны.`,
          answers: [num(v, 'м/с')],
          hint: r`$v = \lambda\nu$.`,
          steps: [r`$v = ${tex(lam)}\cdot ${nu} = ${tex(v)}$ м/с.`],
        };
      }
      if (unknown === 'lambda') {
        return {
          text: `Волна частотой ${nu} Гц распространяется со скоростью ${txt(v)} м/с. Найдите длину волны.`,
          answers: [num(lam, 'м')],
          hint: r`$\lambda = v/\nu$.`,
          steps: [r`$\lambda = \dfrac{${tex(v)}}{${nu}} = ${tex(lam)}$ м.`],
        };
      }
      return {
        text: `Волна длиной ${txt(lam)} м распространяется со скоростью ${txt(v)} м/с. Найдите частоту колебаний.`,
        answers: [num(nu, 'Гц')],
        hint: r`$\nu = v/\lambda$.`,
        steps: [r`$\nu = \dfrac{${tex(v)}}{${tex(lam)}} = ${tex(nu)}$ Гц.`],
      };
    },
  },
  {
    id: 'wave-phase-difference',
    topic: 4,
    title: 'Длина волны по $\\Delta\\varphi$ и $\\Delta x$',
    make(rng) {
      const askLambda = rng.next() < 0.6;
      // Δφ = kπ; в обратной задаче ответ — угол, держим его меньше π
      const k = askLambda ? rng.pick([0.25, 0.5, 0.75, 1, 1.25, 1.5]) : rng.pick([0.25, 0.5, 0.75]);
      const lam = rng.int(2, 40);
      const dx = (k * lam) / 2;
      if (askLambda) {
        return {
          text: r`Две точки на одном луче находятся на расстоянии ${txt(dx)} м друг от друга; разность фаз их колебаний $${tex(k)}\pi$. Найдите длину волны.`,
          answers: [num(lam, 'м')],
          hint: r`$\Delta\varphi = \dfrac{2\pi\Delta x}{\lambda}$.`,
          steps: [r`$\lambda = \dfrac{2\pi\Delta x}{\Delta\varphi} = \dfrac{2\pi\cdot ${tex(dx)}}{${tex(k)}\pi} = ${tex(lam)}$ м.`],
        };
      }
      return {
        text: `Длина волны ${lam} м. Найдите разность фаз колебаний двух точек луча, отстоящих друг от друга на ${txt(dx)} м (в радианах, можно через π).`,
        answers: [angleRad(k * PI)],
        hint: r`$\Delta\varphi = \dfrac{2\pi\Delta x}{\lambda}$.`,
        steps: [r`$\Delta\varphi = \dfrac{2\pi\cdot ${tex(dx)}}{${lam}} = ${tex(k)}\pi = ${tex(k * PI)}$ рад.`],
      };
    },
  },

  // ───────────── Тема 5. ЭМ-волны: n, ε ─────────────
  {
    id: 'em-n-from-lambda-nu',
    topic: 5,
    title: 'Показатель преломления по $\\lambda$ и $\\nu$',
    make(rng) {
      const nu = rng.step(4, 7.5, 0.5) * 1e14;
      const n0 = rng.step(1.3, 2.4, 0.05);
      const lamNm = Math.round(C / (n0 * nu) / 1e-9);
      const v = lamNm * 1e-9 * nu;
      const n = C / v;
      return {
        text: `Длина световой волны в стекле ${lamNm} нм, частота ${txt(nu)} Гц. Найдите показатель преломления стекла.`,
        answers: [num(n, '')],
        hint: r`$v = \lambda\nu$, $n = c/v$.`,
        steps: [r`$v = ${lamNm}\cdot10^{-9}\cdot ${tex(nu)} = ${tex(v)}$ м/с, $n = \dfrac{c}{v} = ${tex(n)}$.`],
      };
    },
  },
  {
    id: 'em-nu-refraction',
    topic: 5,
    title: 'Частота по закону преломления',
    make(rng) {
      const p = retry(
        rng,
        (g) => ({ a: g.pick([30, 40, 45, 50, 60, 70, 80]), b: g.int(15, 45) }),
        (p) => {
          const n = Math.sin(toRad(p.a)) / Math.sin(toRad(p.b));
          return n >= 1.2 && n <= 2.4;
        },
      );
      const lamNm = rng.int(20, 50) * 10;
      const n = Math.sin(toRad(p.a)) / Math.sin(toRad(p.b));
      const v = C / n;
      const nu = v / (lamNm * 1e-9);
      return {
        text: `Свет падает на прозрачное вещество под углом ${p.a}°, угол преломления ${p.b}°. Длина волны в веществе ${lamNm} нм. Найдите частоту волны.`,
        answers: [num(nu, 'Гц')],
        hint: r`$n = \dfrac{\sin\alpha}{\sin\beta}$, $v = c/n$, $\nu = v/\lambda$.`,
        steps: [
          r`$n = \dfrac{\sin ${p.a}^\circ}{\sin ${p.b}^\circ} = ${tex(n)}$, $v = c/n = ${tex(v)}$ м/с.`,
          r`$\nu = \dfrac{${tex(v)}}{${lamNm}\cdot10^{-9}} = ${tex(nu)}$ Гц.`,
        ],
      };
    },
  },
  {
    id: 'em-lambda-tir',
    topic: 5,
    title: 'Длина волны по синусу угла полного внутреннего отражения',
    make(rng) {
      const s = rng.step(0.4, 0.8, 0.01);
      const nu = rng.step(4, 7.5, 0.5) * 1e14;
      const v = C * s;
      const lamNm = (v / nu) * 1e9;
      return {
        text: `Синус предельного угла полного внутреннего отражения для вещества ${txt(s)}. Частота света ${txt(nu)} Гц. Найдите длину волны в этом веществе.`,
        answers: [num(lamNm, 'нм')],
        hint: r`$\sin\alpha_{пр} = 1/n$ ⇒ $v = c/n = c\sin\alpha_{пр}$, $\lambda = v/\nu$.`,
        steps: [
          r`$v = c\sin\alpha_{пр} = 3\cdot10^8\cdot ${tex(s)} = ${tex(v)}$ м/с.`,
          r`$\lambda = \dfrac{v}{\nu} = ${tex(v / nu)}$ м $= ${tex(lamNm)}$ нм.`,
        ],
      };
    },
  },
  {
    id: 'em-nu-eps-lambda',
    topic: 5,
    title: 'Частота по $\\varepsilon$ и $\\lambda$',
    make(rng) {
      const eps = rng.pick([1.69, 2.25, 2.56, 3, 4, 4.84, 6.25]);
      const lamNm = rng.int(20, 50) * 10;
      const n = Math.sqrt(eps);
      const nu = C / n / (lamNm * 1e-9);
      return {
        text: `Световая волна в немагнитном веществе с диэлектрической проницаемостью ${txt(eps)} имеет длину ${lamNm} нм. Найдите частоту волны.`,
        answers: [num(nu, 'Гц')],
        hint: r`$n = \sqrt{\varepsilon}$, $v = c/n$, $\nu = v/\lambda$.`,
        steps: [r`$n = \sqrt{${tex(eps)}} = ${tex(n)}$, $\nu = \dfrac{c}{n\lambda} = \dfrac{3\cdot10^8}{${tex(n)}\cdot ${lamNm}\cdot10^{-9}} = ${tex(nu)}$ Гц.`],
      };
    },
  },

  // ───────────── Тема 5. Ток смещения, поля, вектор Пойнтинга ─────────────
  {
    id: 'em-displacement-current',
    topic: 5,
    title: 'Ток смещения $j_{см} = \\varepsilon\\varepsilon_0\\omega E_0$ (и обратные задачи)',
    make(rng) {
      const variant = rng.pick(['j', 'eps', 'lambda'] as const);
      if (variant === 'j') {
        const E = rng.int(1, 100);
        const lam = rng.int(1, 100) * 10;
        const w = (2 * PI * C) / lam;
        const j = EPS0 * w * E;
        return {
          text: `Электромагнитная волна длиной ${lam} м распространяется в вакууме; амплитуда напряжённости электрического поля ${E} В/м. Найдите амплитуду плотности тока смещения.`,
          answers: [num(j * 1e3, 'мА/м²')],
          hint: r`$j_0 = \varepsilon_0\omega E_0$, $\omega = 2\pi c/\lambda$.`,
          steps: [
            r`$\omega = \dfrac{2\pi c}{\lambda} = ${tex(w)}$ рад/с.`,
            r`$j_0 = 8{,}85\cdot10^{-12}\cdot ${tex(w)}\cdot ${E} = ${tex(j)}$ А/м² $= ${tex(j * 1e3)}$ мА/м².`,
          ],
        };
      }
      const eps = rng.step(1.5, 10, 0.5);
      const E = rng.int(1, 50);
      const nuMHz = rng.int(1, 50);
      const w = 2 * PI * nuMHz * 1e6;
      const jmA = round3(eps * EPS0 * w * E * 1e3);
      if (variant === 'eps') {
        const epsAns = (jmA * 1e-3) / (EPS0 * w * E);
        return {
          text: `Плоская волна частотой ${nuMHz} МГц распространяется в среде; амплитуда напряжённости электрического поля ${E} В/м, амплитуда плотности тока смещения ${txt(jmA)} мА/м². Найдите диэлектрическую проницаемость среды.`,
          answers: [num(epsAns, '')],
          hint: r`$\varepsilon = \dfrac{j_0}{\varepsilon_0\omega E_0}$, $\omega = 2\pi\nu$.`,
          steps: [
            r`$\omega = 2\pi\nu = ${tex(w)}$ рад/с.`,
            r`$\varepsilon = \dfrac{${tex(jmA * 1e-3)}}{8{,}85\cdot10^{-12}\cdot ${tex(w)}\cdot ${E}} = ${tex(epsAns)}$.`,
          ],
        };
      }
      const wFromData = (jmA * 1e-3) / (eps * EPS0 * E);
      const lam0 = (2 * PI * C) / wFromData;
      return {
        text: `Электромагнитная волна распространяется в веществе с диэлектрической проницаемостью ${txt(eps)}. Амплитуда плотности тока смещения ${txt(jmA)} мА/м², амплитуда напряжённости электрического поля ${E} В/м. Найдите длину волны в вакууме.`,
        answers: [num(lam0, 'м')],
        hint: r`$\omega = \dfrac{j_0}{\varepsilon\varepsilon_0E_0}$, $\lambda_0 = \dfrac{2\pi c}{\omega}$.`,
        steps: [
          r`$\omega = \dfrac{${tex(jmA * 1e-3)}}{${tex(eps)}\cdot 8{,}85\cdot10^{-12}\cdot ${E}} = ${tex(wFromData)}$ рад/с.`,
          r`$\lambda_0 = \dfrac{2\pi c}{\omega} = ${tex(lam0)}$ м.`,
        ],
      };
    },
  },
  {
    id: 'em-conduction-ratio',
    topic: 5,
    title: 'Отношение $j_{пр}/j_{см}$',
    make(rng) {
      const nuMHz = rng.pick([1, 3, 10, 30, 100, 300, 1000]);
      const eps = rng.int(2, 80);
      const sigma = rng.pick([0.001, 0.01, 0.05, 0.1, 0.5, 1, 4]);
      const w = 2 * PI * nuMHz * 1e6;
      const ratio = sigma / (eps * EPS0 * w);
      return {
        text: `Плоская электромагнитная волна частотой ${nuMHz} МГц распространяется в среде с диэлектрической проницаемостью ${eps} и удельной проводимостью ${txt(sigma)} См/м. Найдите отношение амплитуд плотностей тока проводимости и тока смещения.`,
        answers: [num(ratio, '')],
        hint: r`$\dfrac{j_{пр}}{j_{см}} = \dfrac{\sigma E_0}{\varepsilon\varepsilon_0\omega E_0} = \dfrac{\sigma}{\varepsilon\varepsilon_0\omega}$.`,
        steps: [r`$\dfrac{j_{пр}}{j_{см}} = \dfrac{${tex(sigma)}}{${eps}\cdot 8{,}85\cdot10^{-12}\cdot 2\pi\cdot ${tex(nuMHz * 1e6)}} = ${tex(ratio)}$.`],
      };
    },
  },
  {
    id: 'em-B-from-E',
    topic: 5,
    title: '$B$ по $E$ и $\\varepsilon$',
    make(rng) {
      const eps = rng.pick([1, 2.25, 4, 6.25, 9, 16]);
      const E = rng.step(0.5, 30, 0.5);
      const B = (E * Math.sqrt(eps)) / C;
      return {
        text: `В немагнитном веществе с диэлектрической проницаемостью ${txt(eps)} распространяется плоская электромагнитная волна с амплитудой напряжённости электрического поля ${txt(E)} В/м. Найдите амплитуду магнитной индукции.`,
        answers: [num(B * 1e9, 'нТл')],
        hint: r`$E = vB$, $v = c/\sqrt\varepsilon$.`,
        steps: [r`$B_0 = \dfrac{E_0\sqrt\varepsilon}{c} = \dfrac{${tex(E)}\cdot ${tex(Math.sqrt(eps))}}{3\cdot10^8} = ${tex(B)}$ Тл $= ${tex(B * 1e9)}$ нТл.`],
      };
    },
  },
  {
    id: 'em-E-from-H',
    topic: 5,
    title: '$E$ по $H$ в вакууме',
    make(rng) {
      const HmA = rng.step(0.5, 50, 0.5);
      const E = Z0 * HmA * 1e-3;
      return {
        text: `В вакууме распространяется плоская электромагнитная волна с амплитудой напряжённости магнитного поля ${txt(HmA)} мА/м. Найдите амплитуду напряжённости электрического поля.`,
        answers: [num(E, 'В/м')],
        hint: r`$\sqrt{\varepsilon_0}E = \sqrt{\mu_0}H \Rightarrow E = Z_0H$, $Z_0 \approx 377$ Ом.`,
        steps: [r`$E_0 = 377\cdot ${tex(HmA * 1e-3)} = ${tex(E)}$ В/м.`],
      };
    },
  },
  {
    id: 'em-eps-from-EH',
    topic: 5,
    title: '$\\varepsilon$ по $E$ и $H$',
    make(rng) {
      const eps0 = rng.pick([1.5, 2, 2.25, 3, 4, 5, 6, 9]);
      const E = rng.int(1, 20);
      const HmA = round3(((E * Math.sqrt(eps0)) / Z0) * 1e3);
      const sq = (Z0 * HmA * 1e-3) / E;
      return {
        text: `В немагнитном веществе распространяется электромагнитная волна; амплитуда напряжённости магнитного поля ${txt(HmA)} мА/м, электрического — ${E} В/м. Найдите диэлектрическую проницаемость вещества.`,
        answers: [num(sq ** 2, '')],
        hint: r`$\dfrac{E}{H} = \dfrac{Z_0}{\sqrt\varepsilon}$.`,
        steps: [r`$\sqrt\varepsilon = \dfrac{377\cdot ${tex(HmA * 1e-3)}}{${E}} = ${tex(sq)}$, $\varepsilon = ${tex(sq ** 2)}$.`],
      };
    },
  },
  {
    id: 'em-poynting-from-H',
    topic: 5,
    title: '$\\langle S\\rangle$ по $H_0$',
    make(rng) {
      const HmA = rng.step(1, 50, 0.5);
      const S = (Z0 * (HmA * 1e-3) ** 2) / 2;
      return {
        text: `Амплитуда напряжённости магнитного поля плоской волны в вакууме ${txt(HmA)} мА/м. Найдите среднее по времени значение вектора Пойнтинга.`,
        answers: [num(S * 1e3, 'мВт/м²')],
        hint: r`$\langle S\rangle = \dfrac{E_0H_0}{2} = \dfrac{Z_0H_0^2}{2}$.`,
        steps: [r`$\langle S\rangle = \dfrac{377\cdot(${tex(HmA * 1e-3)})^2}{2} = ${tex(S)}$ Вт/м² $= ${tex(S * 1e3)}$ мВт/м².`],
      };
    },
  },
  {
    id: 'em-energy-through-area',
    topic: 5,
    title: 'Энергия через площадку за время $t$',
    make(rng) {
      const HmA = rng.step(1, 50, 0.5);
      const areaCm2 = rng.pick([10, 25, 50, 100, 200, 500]);
      const minutes = rng.pick([1, 5, 10, 30, 60, 120]);
      const S = (Z0 * (HmA * 1e-3) ** 2) / 2;
      const W = S * areaCm2 * 1e-4 * minutes * 60;
      const timeWords = minutes >= 60 ? `${minutes / 60} ч` : `${minutes} мин`;
      return {
        text: `Плоская электромагнитная волна в вакууме имеет амплитуду напряжённости магнитного поля ${txt(HmA)} мА/м. Какую энергию она переносит за ${timeWords} через площадку ${areaCm2} см², перпендикулярную направлению распространения?`,
        answers: [num(W, 'Дж')],
        hint: r`$W = \langle S\rangle\cdot S_{пл}\cdot t$, $\langle S\rangle = Z_0H_0^2/2$.`,
        steps: [
          r`$\langle S\rangle = \dfrac{377\cdot(${tex(HmA * 1e-3)})^2}{2} = ${tex(S)}$ Вт/м².`,
          r`$W = ${tex(S)}\cdot ${tex(areaCm2 * 1e-4)}\cdot ${minutes * 60} = ${tex(W)}$ Дж.`,
        ],
      };
    },
  },
  {
    id: 'em-H-from-intensity',
    topic: 5,
    title: '$H_0$ по интенсивности',
    make(rng) {
      const ImW = rng.step(0.05, 5, 0.05);
      const H = Math.sqrt((2 * ImW * 1e-3) / Z0);
      return {
        text: `Интенсивность плоской электромагнитной волны в вакууме ${txt(ImW)} мВт/м². Найдите амплитуду напряжённости магнитного поля.`,
        answers: [num(H * 1e3, 'мА/м')],
        hint: r`$I = \dfrac{Z_0H_0^2}{2} \Rightarrow H_0 = \sqrt{\dfrac{2I}{Z_0}}$.`,
        steps: [r`$H_0 = \sqrt{\dfrac{2\cdot ${tex(ImW * 1e-3)}}{377}} = ${tex(H)}$ А/м $= ${tex(H * 1e3)}$ мА/м.`],
      };
    },
  },
  {
    id: 'em-E-point-source',
    topic: 5,
    title: '$E_0$ от точечного источника мощности $P$',
    make(rng) {
      const P = rng.int(1, 50) * 10;
      const R = rng.int(1, 50);
      const I = P / (4 * PI * R ** 2);
      const E = Math.sqrt(2 * Z0 * I);
      return {
        text: `Точечный источник мощностью ${P} Вт излучает равномерно во все стороны. Найдите амплитуду напряжённости электрического поля на расстоянии ${R} м от источника.`,
        answers: [num(E, 'В/м')],
        hint: r`$I = \dfrac{P}{4\pi r^2}$, $I = \dfrac{E_0^2}{2Z_0}$.`,
        steps: [
          r`$I = \dfrac{${P}}{4\pi\cdot ${R}^2} = ${tex(I)}$ Вт/м².`,
          r`$E_0 = \sqrt{2Z_0I} = \sqrt{2\cdot 377\cdot ${tex(I)}} = ${tex(E)}$ В/м.`,
        ],
      };
    },
  },
];
