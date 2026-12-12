import type { Rng } from '../../lib/random';
import type { AnswerSpec, SolvedProblem } from '../../lib/types';
import type { TopicId } from '../topics';

export interface GeneratorTemplate {
  id: string;
  topic: TopicId;
  title: string;
  /** Тип задачи из контрольной: Тест №3 (магнетизм, ЭМИ) или Тест №4 (колебания и волны). */
  kr?: 3 | 4;
  make(rng: Rng): SolvedProblem;
}

export const r = String.raw;
export const PI = Math.PI;

export const num = (value: number, unit: string, label?: string): AnswerSpec => ({ value, unit, label });
export const signedNum = (value: number, unit: string, label?: string): AnswerSpec => ({ value, unit, label, signed: true });
export const choice = (value: number, options: string[], label?: string): AnswerSpec => ({ value, unit: '', kind: 'choice', options, label });
export const angleDeg = (value: number, label?: string): AnswerSpec => ({ value, unit: '°', kind: 'angle', label });
export const angleRad = (value: number, label?: string): AnswerSpec => ({ value, unit: 'рад', kind: 'angle', label });

/** Округление до 3 значащих цифр — чтобы данные в условии были «как в задачнике». */
export const round3 = (x: number) => Number(x.toPrecision(3));

/** Повторяет генерацию, пока условие не выполнено (например, чтобы ответ не попал в ноль). */
export function retry<T>(rng: Rng, make: (rng: Rng) => T, ok: (v: T) => boolean, attempts = 50): T {
  for (let i = 0; i < attempts; i++) {
    const v = make(rng);
    if (ok(v)) return v;
  }
  throw new Error('не удалось подобрать параметры задачи');
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

/** Коэффициент вида (p/q)·π для TeX: 2\pi, \pi/3, 2\pi/5, \pi. */
export function piTex(p: number, q: number): string {
  const g = gcd(p, q);
  const a = p / g, b = q / g;
  const num = a === 1 ? '\\pi' : `${a}\\pi`;
  return b === 1 ? num : `${num}/${b}`;
}
