import { describe, expect, it } from 'vitest';
import { problemByNumber } from '../src/data/problems';
import { SOLUTIONS } from '../src/data/solutions';
import { THEORY } from '../src/data/theory';
import { EXAM_PROBLEM_COUNT, makeExamVariant } from '../src/lib/exam';
import { Rng } from '../src/lib/random';

describe('вариант пробной КР', () => {
  it('5 задач из разных тем, ровно одна со звёздочкой, все с числовым ответом, + вопрос теории', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const v = makeExamVariant(new Rng(seed));
      const problems = v.problemNumbers.map((n) => problemByNumber(n)!);
      expect(problems).toHaveLength(EXAM_PROBLEM_COUNT);
      expect(new Set(problems.map((p) => p.topic)).size).toBe(EXAM_PROBLEM_COUNT);
      expect(problems.filter((p) => p.star)).toHaveLength(1);
      for (const p of problems) expect(SOLUTIONS[p.number]().answers.length).toBeGreaterThan(0);
      expect(THEORY.some((q) => q.number === v.theoryNumber)).toBe(true);
    }
  });
});
