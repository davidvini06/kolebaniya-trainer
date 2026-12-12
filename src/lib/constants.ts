/** Константы, которые подставляются во всех решениях (как в пособии). */
export const G = 9.8; // м/с²
export const C = 3e8; // м/с
export const EPS0 = 8.85e-12; // Ф/м
export const MU0 = 4 * Math.PI * 1e-7; // Гн/м
export const Z0 = 377; // Ом, волновое сопротивление вакуума
export const E_CHARGE = 1.6e-19; // Кл, элементарный заряд
export const M_E = 9.1e-31; // кг, масса электрона
export const M_P = 1.67e-27; // кг, масса протона (≈ 1836 mₑ)

export const DEG = Math.PI / 180;
export const toDeg = (rad: number) => rad / DEG;
export const toRad = (deg: number) => deg * DEG;

/** arcsin, который не молчит при выходе за область определения. */
export function safeAsin(x: number): number {
  if (!(Math.abs(x) <= 1 + 1e-12)) throw new RangeError(`arcsin(${x}): |x| > 1`);
  return Math.asin(Math.max(-1, Math.min(1, x)));
}

export function safeAcos(x: number): number {
  if (!(Math.abs(x) <= 1 + 1e-12)) throw new RangeError(`arccos(${x}): |x| > 1`);
  return Math.acos(Math.max(-1, Math.min(1, x)));
}

export function safeSqrt(x: number): number {
  if (!(x >= -1e-12)) throw new RangeError(`sqrt(${x}): отрицательный аргумент`);
  return Math.sqrt(Math.max(0, x));
}
