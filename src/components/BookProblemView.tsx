import { SOLUTIONS, type BookSolution } from '../data/solutions';
import { topicById } from '../data/topics';
import type { BookProblem } from '../lib/types';
import type { SolverContent } from './ProblemSolver';
import { RichText } from './RichText';

const cache = new Map<number, BookSolution>();

export function bookSolution(n: number): BookSolution {
  let s = cache.get(n);
  if (!s) {
    s = SOLUTIONS[n]();
    cache.set(n, s);
  }
  return s;
}

export function solverContent(p: BookProblem): SolverContent {
  const s = bookSolution(p.number);
  const notes: string[] = [];
  if (p.bookAnswer && !s.disputed) notes.push(`Ответ пособия: ${p.bookAnswer}.`);
  if (s.note) notes.push(s.note);
  return { answers: s.answers, hint: s.hint, steps: s.steps, symbolic: s.symbolic, extraAnswerNote: notes.join(' ') || undefined };
}

export function BookProblemHeader({ p, showTopic = true }: { p: BookProblem; showTopic?: boolean }) {
  const s = bookSolution(p.number);
  return (
    <>
      <div className="problem-head">
        <span className="problem-number">№ {p.number}{p.star && <span className="star" title="Повышенная сложность">*</span>}</span>
        {showTopic && <span className="tag">{topicById(p.topic).short}</span>}
        {p.star && <span className="tag star-tag">повышенная сложность</span>}
      </div>
      <RichText className="problem-text" text={p.text} block />
      {s.disputed && (
        <div className="warning" role="note">
          <strong>⚠ Ответ пособия может быть неверным.</strong> В пособии: {s.disputed.bookValue}. Проверка идёт по расчёту.
          <details><summary>Почему</summary>{s.disputed.note}</details>
        </div>
      )}
      {s.missingBookAnswer && (
        <div className="warning" role="note">
          <strong>⚠ В пособии нет ответа к этой задаче.</strong> Проверка идёт по расчёту — ответ пособия может отличаться.
        </div>
      )}
    </>
  );
}
