import { BOOK_PROBLEMS } from '../data/problems';
import { SOLUTIONS } from '../data/solutions';
import { THEORY } from '../data/theory';
import type { TopicId } from '../data/topics';
import type { Rng } from './random';

export const EXAM_PROBLEM_COUNT = 5;
export const EXAM_DURATION_MS = 60 * 60 * 1000;

export interface ExamVariant {
  problemNumbers: number[];
  theoryNumber: number;
}

/** В КР берём только задачи с числовым ответом (ответ в общем виде проверить автоматически нельзя). */
function isGradable(n: number): boolean {
  return SOLUTIONS[n]().answers.length > 0;
}

/**
 * Вариант пробной КР: 5 задач из разных тем, ровно одна со звёздочкой, и 1 вопрос теории.
 * Сначала выбираем задачу со звёздочкой, затем по одной обычной задаче из 4 других тем.
 */
export function makeExamVariant(rng: Rng): ExamVariant {
  const gradable = BOOK_PROBLEMS.filter((p) => isGradable(p.number));
  const starred = gradable.filter((p) => p.star);
  const star = rng.pick(starred);

  const byTopic = new Map<TopicId, number[]>();
  for (const p of gradable) {
    if (p.star || p.topic === star.topic) continue;
    byTopic.set(p.topic, [...(byTopic.get(p.topic) ?? []), p.number]);
  }
  const topics = rng.shuffle([...byTopic.keys()]).slice(0, EXAM_PROBLEM_COUNT - 1);
  const others = topics.map((t) => rng.pick(byTopic.get(t)!));

  const problemNumbers = rng.shuffle([star.number, ...others]);
  return { problemNumbers, theoryNumber: rng.pick(THEORY).number };
}
