import type { Figure } from './figures';
import type { TopicId } from '../data/topics';

/**
 * Один ожидаемый числовой ответ.
 * Для углов (kind = 'angle') value задаётся в единицах unit: '°' или 'рад'.
 */
export interface AnswerSpec {
  value: number;
  unit: string;
  label?: string;
  kind?: 'number' | 'angle' | 'choice';
  /** Для kind = 'choice': варианты; value — индекс правильного. */
  options?: string[];
  /** Ответ может быть отрицательным (координата, скорость…). */
  signed?: boolean;
}

/** Задача с готовым решением — общая форма для задач пособия и генератора. */
export interface SolvedProblem {
  text: string;
  /** Рисунок к условию (график, схема) — как в контрольной. */
  figure?: Figure;
  answers: AnswerSpec[];
  hint: string;
  steps: string[];
}

export interface BookProblem {
  number: number;
  topic: TopicId;
  star: boolean;
  text: string;
  bookAnswer: string | null;
  unit: string;
}
