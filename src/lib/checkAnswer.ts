import { toDeg } from './constants';
import { parseAnswer } from './parseAnswer';
import type { AnswerSpec } from './types';

export const RELATIVE_TOLERANCE = 0.03;

export type CheckResult =
  | { status: 'empty' }
  | { status: 'invalid' }
  | { status: 'correct'; value: number }
  | { status: 'wrong'; value: number };

export function isClose(actual: number, expected: number, tol = RELATIVE_TOLERANCE): boolean {
  return Math.abs(actual - expected) <= tol * Math.abs(expected) + 1e-15;
}

/**
 * Проверяет ответ с относительным допуском 3 %.
 * Для углов принимаются и градусы, и радианы: «60», «60°», «π/3», «1,047 рад».
 * Число без пометок пробуем и как градусы, и как радианы — перепутать их на практике невозможно.
 */
export function checkAnswer(input: string, spec: AnswerSpec): CheckResult {
  if (!input.trim()) return { status: 'empty' };
  if (spec.kind === 'choice') {
    const idx = Number(input);
    return idx === spec.value ? { status: 'correct', value: idx } : { status: 'wrong', value: idx };
  }
  const parsed = parseAnswer(input, spec.unit);
  if (!parsed) return { status: 'invalid' };

  if (spec.kind !== 'angle') {
    return isClose(parsed.value, spec.value)
      ? { status: 'correct', value: parsed.value }
      : { status: 'wrong', value: parsed.value };
  }

  const expectedDeg = spec.unit === 'рад' ? toDeg(spec.value) : spec.value;
  const candidates: number[] = [];
  if (parsed.degrees) candidates.push(parsed.value);
  else if (parsed.radians) candidates.push(toDeg(parsed.value));
  else candidates.push(parsed.value, toDeg(parsed.value));

  const ok = candidates.some((deg) => isClose(deg, expectedDeg));
  return ok ? { status: 'correct', value: parsed.value } : { status: 'wrong', value: parsed.value };
}
