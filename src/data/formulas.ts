import type { TopicId } from './topics';

export interface FormulaCard {
  id: string;
  topic: TopicId;
  /** Ситуация или название — лицевая сторона. */
  front: string;
  /** Формула KaTeX (display). */
  formula: string;
  /** Одна строка: что означает каждая буква. */
  legend: string;
}

const r = String.raw;

export const FORMULAS: FormulaCard[] = [
  // 1. Гармонические колебания
  { id: 'harm-law', topic: 1, front: 'Закон гармонических колебаний', formula: r`x = A\cos(\omega_0 t + \varphi_0)`, legend: 'A — амплитуда, ω₀ — циклическая частота, φ₀ — начальная фаза, ω₀t + φ₀ — фаза.' },
  { id: 'harm-omega', topic: 1, front: 'Связь циклической частоты, частоты и периода', formula: r`\omega = 2\pi\nu = \dfrac{2\pi}{T}`, legend: 'ν — частота (Гц), T — период (с), ω — циклическая частота (рад/с).' },
  { id: 'harm-ode', topic: 1, front: 'Дифференциальное уравнение свободных гармонических колебаний', formula: r`\ddot x + \omega_0^2x = 0`, legend: 'ẍ — вторая производная смещения по времени, ω₀ — собственная частота.' },
  { id: 'harm-v', topic: 1, front: 'Скорость при гармонических колебаниях и её максимум', formula: r`v = -A\omega\sin(\omega t + \varphi_0),\quad v_{max} = A\omega`, legend: 'Скорость опережает смещение по фазе на π/2.' },
  { id: 'harm-a', topic: 1, front: 'Ускорение при гармонических колебаниях и его максимум', formula: r`a = -\omega^2x,\quad a_{max} = A\omega^2`, legend: 'Ускорение в противофазе со смещением, максимально в крайних точках.' },
  { id: 'harm-A-init', topic: 1, front: 'Амплитуда и начальная фаза по начальным условиям x₀, v₀', formula: r`A = \sqrt{x_0^2 + \dfrac{v_0^2}{\omega_0^2}},\quad \operatorname{tg}\varphi_0 = -\dfrac{v_0}{\omega_0x_0}`, legend: 'Для x = A cos(ω₀t + φ₀): x₀ = A cos φ₀, v₀ = −Aω₀ sin φ₀.' },
  { id: 'harm-energy', topic: 1, front: 'Полная энергия гармонических колебаний', formula: r`E = \dfrac{kA^2}{2} = \dfrac{mA^2\omega_0^2}{2} = E_{k,max} = E_{p,max}`, legend: 'k = mω₀² — жёсткость (коэффициент квазиупругой силы), m — масса.' },
  { id: 'harm-ek-ep', topic: 1, front: 'Кинетическая и потенциальная энергия в момент t', formula: r`E_k = E\sin^2(\omega t + \varphi_0),\quad E_p = E\cos^2(\omega t + \varphi_0)`, legend: 'Энергии колеблются с частотой 2ω; средние ⟨E_k⟩ = ⟨E_p⟩ = E/2.' },
  { id: 'harm-sum', topic: 1, front: 'Амплитуда суммы двух колебаний одного направления и частоты', formula: r`A^2 = A_1^2 + A_2^2 + 2A_1A_2\cos(\varphi_2 - \varphi_1)`, legend: 'Метод векторных диаграмм: складываются векторы амплитуд.' },
  { id: 'rot-energy', topic: 1, front: 'Кинетическая энергия вращающегося тела (физический маятник)', formula: r`E_k = \dfrac{I\Omega^2}{2}`, legend: 'I — момент инерции относительно оси, Ω — угловая скорость.' },

  // 2. Маятники
  { id: 'spring-T', topic: 2, front: 'Период пружинного маятника', formula: r`T = 2\pi\sqrt{\dfrac{m}{k}}`, legend: 'm — масса груза, k — жёсткость пружины (k = F/Δx).' },
  { id: 'math-T', topic: 2, front: 'Период математического маятника', formula: r`T = 2\pi\sqrt{\dfrac{l}{g}}`, legend: 'l — длина нити, g = 9,8 м/с²; формула верна для малых углов.' },
  { id: 'phys-T', topic: 2, front: 'Период физического маятника', formula: r`T = 2\pi\sqrt{\dfrac{I}{mgd}}`, legend: 'I — момент инерции относительно оси подвеса, d — расстояние от оси до центра масс.' },
  { id: 'phys-lred', topic: 2, front: 'Приведённая длина физического маятника', formula: r`l_{пр} = \dfrac{I}{md}`, legend: 'Длина математического маятника с тем же периодом.' },
  { id: 'steiner', topic: 2, front: 'Теорема Штейнера', formula: r`I = I_c + md^2`, legend: 'I_c — момент инерции относительно параллельной оси через центр масс, d — расстояние между осями.' },
  { id: 'inertia-bodies', topic: 2, front: 'Моменты инерции стержня, кольца, диска относительно центра', formula: r`I_{стерж} = \dfrac{ml^2}{12},\quad I_{кольца} = mR^2,\quad I_{диска} = \dfrac{mR^2}{2}`, legend: 'Ось стержня — перпендикулярно ему; кольца и диска — перпендикулярно плоскости.' },
  { id: 'rod-end-T', topic: 2, front: 'Период стержня, подвешенного за конец', formula: r`T = 2\pi\sqrt{\dfrac{2l}{3g}}`, legend: 'I = ml²/3, d = l/2.' },
  { id: 'ring-T', topic: 2, front: 'Период кольца, подвешенного за точку окружности', formula: r`T = 2\pi\sqrt{\dfrac{2R}{g}}`, legend: 'I = 2mR² (Штейнер), d = R.' },
  { id: 'small-osc-U', topic: 2, front: 'Период малых колебаний в потенциальной яме U(x)', formula: r`\omega_0 = \sqrt{\dfrac{U''(x_0)}{m}}`, legend: 'x₀ — минимум U; U ≈ U(x₀) + ½U″(x₀)(x − x₀)², т. е. k_эфф = U″(x₀).' },

  // 3. Затухание и вынужденные колебания
  { id: 'damp-ode', topic: 3, front: 'Дифференциальное уравнение затухающих колебаний', formula: r`\ddot x + 2\beta\dot x + \omega_0^2x = 0`, legend: 'β = r/(2m) — коэффициент затухания, r — коэффициент сопротивления, ω₀ — собственная частота.' },
  { id: 'damp-sol', topic: 3, front: 'Решение уравнения затухающих колебаний', formula: r`x = A_0e^{-\beta t}\cos(\omega t + \varphi_0)`, legend: 'A₀e^(−βt) — амплитуда, убывающая экспоненциально.' },
  { id: 'damp-omega', topic: 3, front: 'Частота затухающих колебаний', formula: r`\omega = \sqrt{\omega_0^2 - \beta^2}`, legend: 'При β ≥ ω₀ движение апериодическое (колебаний нет).' },
  { id: 'damp-tau', topic: 3, front: 'Время релаксации', formula: r`\tau = \dfrac{1}{\beta}`, legend: 'За время τ амплитуда убывает в e раз.' },
  { id: 'damp-lambda', topic: 3, front: 'Логарифмический декремент затухания', formula: r`\lambda = \ln\dfrac{A(t)}{A(t+T)} = \beta T = \dfrac{1}{N_e}`, legend: 'T — период затухающих колебаний, N_e — число колебаний, за которое амплитуда убывает в e раз.' },
  { id: 'damp-Q', topic: 3, front: 'Добротность колебательной системы', formula: r`Q = \dfrac{\pi}{\lambda} = \pi N_e`, legend: 'Чем больше Q, тем медленнее затухают колебания.' },
  { id: 'forced-ode', topic: 3, front: 'Уравнение вынужденных колебаний', formula: r`\ddot x + 2\beta\dot x + \omega_0^2x = f_0\cos\Omega t`, legend: 'f₀ = F₀/m, Ω — частота вынуждающей силы; установившиеся колебания идут с частотой Ω.' },
  { id: 'forced-A', topic: 3, front: 'Амплитуда установившихся вынужденных колебаний', formula: r`A = \dfrac{f_0}{\sqrt{(\omega_0^2 - \Omega^2)^2 + 4\beta^2\Omega^2}}`, legend: 'f₀ = F₀/m — амплитуда силы на единицу массы.' },
  { id: 'resonance', topic: 3, front: 'Резонансная частота (резонанс смещения)', formula: r`\Omega_{рез} = \sqrt{\omega_0^2 - 2\beta^2}`, legend: 'При β → 0 резонанс наступает при Ω = ω₀, а амплитуда растёт неограниченно.' },

  // 4. Механические волны
  { id: 'wave-v', topic: 4, front: 'Связь скорости, длины волны и частоты', formula: r`v = \lambda\nu = \dfrac{\lambda}{T}`, legend: 'λ — длина волны, ν — частота, T — период.' },
  { id: 'wave-eq', topic: 4, front: 'Уравнение плоской бегущей волны', formula: r`\xi(x,t) = A\cos(\omega t - kx + \varphi_0)`, legend: 'k = 2π/λ — волновое число, ξ — смещение частиц среды.' },
  { id: 'wave-dphi', topic: 4, front: 'Разность фаз двух точек на одном луче', formula: r`\Delta\varphi = \dfrac{2\pi}{\lambda}\Delta x = k\Delta x`, legend: 'Δx — расстояние между точками вдоль направления распространения.' },
  { id: 'wave-sin-read', topic: 4, front: 'Как прочитать уравнение ξ = A·sin(ωt − kx) (Тест №4)', formula: r`v = \dfrac{\omega}{k},\quad \lambda = \dfrac{2\pi}{k},\quad \nu = \dfrac{\omega}{2\pi},\quad T = \dfrac{2\pi}{\omega}`, legend: 'Перед t стоит ω, перед x — k. Пример: ξ = 0,2 sin(3,14t − 62,8x) → v = 0,05 м/с, λ = 0,1 м, ν = 0,5 Гц.' },
  { id: 'wave-sin-write', topic: 4, front: 'Как записать уравнение волны по T (или ν), v, λ, A', formula: r`\xi = A\sin\!\left(\dfrac{2\pi}{T}t - \dfrac{2\pi}{\lambda}x\right),\quad \lambda = vT = \dfrac{v}{\nu}`, legend: 'Амплитуду переводим в метры. T = 2 с, v = 3 м/с, A = 10 см → ξ = 0,1 sin(πt − (π/3)x).' },
  { id: 'standing', topic: 4, front: 'Стоячая волна, узлы и пучности', formula: r`\xi = 2A\cos kx\cos\omega t,\quad x_{узл} = \left(m + \tfrac12\right)\dfrac{\lambda}{2},\ x_{пучн} = m\dfrac{\lambda}{2}`, legend: 'Расстояние между соседними узлами (пучностями) λ/2.' },

  // 5. Электромагнитные волны
  { id: 'em-v', topic: 5, front: 'Скорость ЭМ-волны в веществе и показатель преломления', formula: r`v = \dfrac{c}{\sqrt{\varepsilon\mu}},\quad n = \dfrac{c}{v} = \sqrt{\varepsilon\mu}`, legend: 'Для немагнитной среды μ = 1 и n = √ε.' },
  { id: 'snell', topic: 5, front: 'Закон преломления', formula: r`n_1\sin\alpha = n_2\sin\beta`, legend: 'α — угол падения, β — угол преломления (от нормали).' },
  { id: 'tir', topic: 5, front: 'Предельный угол полного внутреннего отражения', formula: r`\sin\alpha_{пр} = \dfrac{n_2}{n_1} = \dfrac1n\ (\text{на границе с воздухом})`, legend: 'ПВО возможно только при переходе в оптически менее плотную среду.' },
  { id: 'em-lambda-medium', topic: 5, front: 'Длина волны в веществе', formula: r`\lambda = \dfrac{\lambda_0}{n}`, legend: 'Частота при переходе в другую среду не меняется, меняются скорость и длина волны.' },
  { id: 'em-EH', topic: 5, front: 'Связь E и H в электромагнитной волне', formula: r`\sqrt{\varepsilon\varepsilon_0}\,E = \sqrt{\mu\mu_0}\,H`, legend: 'В вакууме E = Z₀H, Z₀ = √(μ₀/ε₀) ≈ 377 Ом.' },
  { id: 'em-EB', topic: 5, front: 'Связь E и B в электромагнитной волне', formula: r`E = vB,\quad \vec E \perp \vec B \perp \vec v`, legend: 'В вакууме E = cB; векторы E, B, v образуют правую тройку.' },
  { id: 'disp-current', topic: 5, front: 'Плотность тока смещения (амплитуда в волне)', formula: r`j_{см} = \dfrac{\partial D}{\partial t} = \varepsilon\varepsilon_0\dfrac{\partial E}{\partial t},\quad j_0 = \varepsilon\varepsilon_0\omega E_0`, legend: 'D = εε₀E — электрическое смещение, ω — циклическая частота волны.' },
  { id: 'cond-ratio', topic: 5, front: 'Отношение токов проводимости и смещения', formula: r`\dfrac{j_{пр}}{j_{см}} = \dfrac{\sigma}{\varepsilon\varepsilon_0\omega}`, legend: 'σ — удельная проводимость среды (См/м).' },
  { id: 'poynting', topic: 5, front: 'Вектор Пойнтинга и его среднее значение', formula: r`\vec S = [\vec E\times\vec H],\quad \langle S\rangle = \dfrac{E_0H_0}{2} = \dfrac{Z_0H_0^2}{2}`, legend: 'S — плотность потока энергии (Вт/м²), ⟨S⟩ — интенсивность.' },
  { id: 'em-w', topic: 5, front: 'Объёмная плотность энергии ЭМ-поля', formula: r`w = \dfrac{\varepsilon\varepsilon_0E^2}{2} + \dfrac{\mu\mu_0H^2}{2},\quad S = wv`, legend: 'В волне электрическая и магнитная части энергии равны.' },
  { id: 'point-source', topic: 5, front: 'Интенсивность точечного источника мощности P', formula: r`I = \dfrac{P}{4\pi r^2}`, legend: 'Мощность равномерно распределяется по сфере радиуса r.' },

  // 6. Интерференция
  { id: 'int-cond', topic: 6, front: 'Условия интерференционных максимума и минимума', formula: r`\Delta = m\lambda\ (\max),\quad \Delta = (2m+1)\dfrac{\lambda}{2}\ (\min)`, legend: 'Δ = n₂l₂ − n₁l₁ — оптическая разность хода, m — целое.' },
  { id: 'young', topic: 6, front: 'Опыт Юнга: координаты максимумов и ширина полосы', formula: r`x_m = \dfrac{mL\lambda}{d},\quad \Delta x = \dfrac{L\lambda}{d}`, legend: 'd — расстояние между щелями, L — расстояние до экрана.' },
  { id: 'plate-path', topic: 6, front: 'Пластинка на пути одного луча', formula: r`\Delta = (n - 1)h`, legend: 'h — толщина пластинки; смещение на k полос, если (n − 1)h = kλ.' },
  { id: 'film', topic: 6, front: 'Разность хода в тонкой плёнке (отражённый свет)', formula: r`\Delta = 2d\sqrt{n^2 - \sin^2 i} \pm \dfrac{\lambda}{2}`, legend: 'd — толщина, i — угол падения; λ/2 — потеря полуволны при отражении от оптически более плотной среды.' },
  { id: 'newton-dark', topic: 6, front: 'Радиус тёмного кольца Ньютона в отражённом свете', formula: r`r_m = \sqrt{mR\lambda}`, legend: 'R — радиус кривизны линзы, m = 1, 2, … (m = 0 — центральное тёмное пятно).' },
  { id: 'newton-bright', topic: 6, front: 'Радиус светлого кольца Ньютона в отражённом свете', formula: r`r_m = \sqrt{\left(m - \tfrac12\right)R\lambda}`, legend: 'm = 1, 2, …; в проходящем свете тёмные и светлые кольца меняются местами.' },

  // 7. Дифракция
  { id: 'slit-min', topic: 7, front: 'Минимумы при дифракции на одной щели', formula: r`b\sin\theta = m\lambda,\quad m = \pm1, \pm2, \dots`, legend: 'b — ширина щели; между минимумами — максимумы, центральный самый яркий.' },
  { id: 'grating-max', topic: 7, front: 'Условие главного максимума дифракционной решётки', formula: r`d\sin\theta = m\lambda`, legend: 'd — период решётки, m — порядок максимума, θ — угол дифракции.' },
  { id: 'grating-mmax', topic: 7, front: 'Наибольший порядок и число максимумов решётки', formula: r`m_{max} = \left\lfloor\dfrac{d}{\lambda}\right\rfloor,\quad N = 2m_{max} + 1`, legend: 'sin θ ≤ 1; если d/λ целое, максимум этого порядка (θ = 90°) не наблюдается.' },
  { id: 'grating-d', topic: 7, front: 'Период решётки по числу штрихов', formula: r`d = \dfrac{1}{N_0} = \dfrac{l}{N}`, legend: 'N₀ — число штрихов на единицу длины, N — полное число штрихов на ширине l.' },
  { id: 'resolving', topic: 7, front: 'Разрешающая способность решётки', formula: r`R = \dfrac{\lambda}{\delta\lambda} = mN`, legend: 'δλ — наименьшая разрешаемая разность длин волн, N — число щелей, m — порядок.' },

  // 8. Поляризация
  { id: 'malus', topic: 8, front: 'Закон Малюса', formula: r`I = I_0\cos^2\alpha`, legend: 'I₀ — интенсивность поляризованного света на входе, α — угол между плоскостью поляризации и плоскостью пропускания.' },
  { id: 'natural-polaroid', topic: 8, front: 'Естественный свет после поляроида (с поглощением k)', formula: r`I = \tfrac12I_0(1 - k)`, legend: 'Идеальный поляроид (k = 0) пропускает половину естественного света.' },
  { id: 'brewster', topic: 8, front: 'Закон Брюстера', formula: r`\operatorname{tg}\theta_Б = \dfrac{n_2}{n_1} = n = \sqrt\varepsilon`, legend: 'При θ_Б отражённый луч полностью поляризован, отражённый и преломлённый лучи перпендикулярны.' },
  { id: 'bouguer', topic: 8, front: 'Закон Бугера (поглощение света)', formula: r`I = I_0e^{-\alpha x}`, legend: 'α — линейный коэффициент поглощения, x — толщина слоя.' },
  // 1. (Тест №4) уравнение по начальному условию
  { id: 'osc-initial-kind', topic: 1, front: 'Вид уравнения по начальному условию (Тест №4)', formula: r`v(0) = v_{max} \Rightarrow x = A\sin\omega t;\qquad x(0) = A \Rightarrow x = A\cos\omega t`, legend: 'Скорость максимальна в положении равновесия (x = 0) — синус; смещение максимально в крайней точке — косинус. Если дана ν, то ω = 2πν.' },
  { id: 'osc-from-graphs', topic: 1, front: 'Период по графикам x(t) и a(t)', formula: r`a_{max} = \omega^2x_{max} \Rightarrow \omega = \sqrt{\dfrac{a_{max}}{x_{max}}},\quad T = \dfrac{2\pi}{\omega}`, legend: 'x_max = 0,1 м, a_max = 10 м/с² → ω = 10 рад/с, T ≈ 0,63 с, ν ≈ 1,6 Гц.' },

  // 9. Магнитное поле
  { id: 'mag-ampere', topic: 9, front: 'Сила Ампера', formula: r`F_A = IBl\sin\alpha`, legend: 'α — угол между током и B. Направление — правило левой руки: B входит в ладонь, 4 пальца по току, большой палец — сила.' },
  { id: 'mag-lorentz', topic: 9, front: 'Сила Лоренца', formula: r`F_Л = qvB\sin\alpha`, legend: 'Правило левой руки: 4 пальца по скорости положительного заряда. Для отрицательного заряда сила направлена наоборот.' },
  { id: 'mag-wire', topic: 9, front: 'Поле прямого тока', formula: r`B = \dfrac{\mu_0 I}{2\pi r},\quad \mu_0 = 4\pi\cdot10^{-7}\ \text{Гн/м}`, legend: 'Линии — окружности вокруг провода, направление по правилу буравчика.' },
  { id: 'mag-superposition', topic: 9, front: 'Два провода: где B = 0', formula: r`\dfrac{I_1}{r_1} = \dfrac{I_2}{r_2}`, legend: 'Сонаправленные токи — между проводами, ближе к меньшему току. Противоположные — снаружи, со стороны меньшего тока.' },
  { id: 'mag-circle', topic: 9, front: 'Частица в магнитном поле: радиус и период', formula: r`R = \dfrac{mv}{qB},\quad T = \dfrac{2\pi m}{qB}`, legend: 'v ⊥ B. Период от скорости не зависит.' },
  { id: 'mag-accel', topic: 9, front: 'Разгон разностью потенциалов', formula: r`qU = \dfrac{mv^2}{2} \Rightarrow v = \sqrt{\dfrac{2qU}{m}},\quad \dfrac qm = \dfrac{v^2}{2U}`, legend: 'e = 1,6·10⁻¹⁹ Кл, mₑ = 9,1·10⁻³¹ кг, m_p ≈ 1836 mₑ.' },
  { id: 'mag-momentum', topic: 9, front: 'Момент импульса на окружности → индукция', formula: r`L = mvR \Rightarrow B = \dfrac{2mU}{L}`, legend: 'Из qU = mv²/2 и R = mv/(qB); заряд сокращается.' },
  { id: 'mag-ratio', topic: 9, front: 'Отношение радиусов при одинаковом U', formula: r`R = \dfrac1B\sqrt{\dfrac{2mU}{q}} \Rightarrow \dfrac{R_p}{R_e} = \sqrt{\dfrac{m_p}{m_e}} = \sqrt{1836} \approx 43`, legend: 'Радиус пропорционален √(m/q).' },
  { id: 'mag-crossed', topic: 9, front: 'Скрещенные поля E ⊥ B', formula: r`qE = qvB \Rightarrow v = \dfrac EB,\qquad \dfrac qm = \dfrac{E^2}{2UB^2}`, legend: 'Частица летит прямо, если электрическая сила уравновешена силой Лоренца.' },
  { id: 'mag-rod', topic: 9, front: 'Проводник на нитях: натяжение нулевое', formula: r`IBl = mg`, legend: 'Сила Ампера вверх. B от нас → ток L→M (слева направо); B на нас → M→L.' },

  // 10. ЭМИ
  { id: 'emi-flux', topic: 10, front: 'Магнитный поток', formula: r`\Phi = BS\cos\alpha`, legend: 'α — угол между B и нормалью к контуру. [Φ] = Вб = Тл·м².' },
  { id: 'emi-faraday', topic: 10, front: 'Закон Фарадея (ЭДС индукции)', formula: r`\mathcal E_i = -\dfrac{d\Phi}{dt},\quad \langle\mathcal E_i\rangle = \dfrac{|\Delta\Phi|}{\Delta t}`, legend: 'По графику Φ(t): ЭДС — наклон участка. Минус — правило Ленца.' },
  { id: 'emi-current', topic: 10, front: 'Индукционный ток', formula: r`I_i = \dfrac{|\mathcal E_i|}{R} = \dfrac{|\Delta\Phi|}{R\,\Delta t}`, legend: 'R — сопротивление контура. На «полочке» графика Φ(t) ток равен нулю.' },
  { id: 'emi-self', topic: 10, front: 'ЭДС самоиндукции', formula: r`\mathcal E_s = -L\dfrac{dI}{dt},\quad \langle\mathcal E_s\rangle = L\dfrac{|\Delta I|}{\Delta t}`, legend: 'Удобно: мГн · мА / с = мкВ. Φ = LI, [L] = Гн.' },
  { id: 'emi-motion', topic: 10, front: 'ЭДС в движущемся проводнике', formula: r`\mathcal E_i = vBl\sin\alpha`, legend: 'Причина — сила Лоренца на заряды в проводнике.' },
  { id: 'emi-energy', topic: 10, front: 'Энергия магнитного поля катушки', formula: r`W = \dfrac{LI^2}{2}`, legend: 'L — индуктивность, I — ток.' },
];
