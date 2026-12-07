import { useMemo, useState } from 'react';
import { BookProblemHeader, bookSolution, solverContent } from '../components/BookProblemView';
import { ProblemSolver } from '../components/ProblemSolver';
import { type TopicSelection, TopicFilter } from '../components/TopicFilter';
import { BOOK_PROBLEMS } from '../data/problems';
import { recordBookAttempt } from '../state/appState';
import { useAppState } from '../state/AppStateContext';

const LAST_KEY = 'kolebaniya-trainer:last-problem';

function readLast(): number {
  try {
    const n = Number(sessionStorage.getItem(LAST_KEY));
    return BOOK_PROBLEMS.some((p) => p.number === n) ? n : BOOK_PROBLEMS[0].number;
  } catch {
    return BOOK_PROBLEMS[0].number;
  }
}

export function ProblemsMode() {
  const { state, update } = useAppState();
  const [topic, setTopic] = useState<TopicSelection>('all');
  const [current, setCurrentRaw] = useState<number>(readLast);
  const list = useMemo(() => BOOK_PROBLEMS.filter((p) => topic === 'all' || p.topic === topic), [topic]);

  const setCurrent = (n: number) => {
    setCurrentRaw(n);
    try { sessionStorage.setItem(LAST_KEY, String(n)); } catch { /* не критично */ }
  };

  const changeTopic = (t: TopicSelection) => {
    setTopic(t);
    const first = BOOK_PROBLEMS.find((p) => t === 'all' || p.topic === t);
    if (first && t !== 'all' && first.topic !== BOOK_PROBLEMS.find((p) => p.number === current)?.topic) setCurrent(first.number);
  };

  const problem = BOOK_PROBLEMS.find((p) => p.number === current)!;
  const idx = list.findIndex((p) => p.number === current);
  const solvedCount = list.filter((p) => state.problems[p.number]?.solved).length;
  const counts = useMemo(() => {
    const c: Record<number, number> = {};
    for (const p of BOOK_PROBLEMS) c[p.topic] = (c[p.topic] ?? 0) + 1;
    return c;
  }, []);

  return (
    <section>
      <header className="mode-head">
        <h2>Задачи из пособия</h2>
        <p className="muted">Решено {solvedCount} из {list.length}. Допуск 3 %; можно писать «2,5», «2.5e8», «2·10^8», углы — в градусах или через π.</p>
      </header>
      <TopicFilter value={topic} onChange={changeTopic} counts={counts} />
      <div className="problems-layout">
        <nav className="problem-grid" aria-label="Номера задач">
          {list.map((p) => {
            const rec = state.problems[p.number];
            const s = bookSolution(p.number);
            const status = rec?.solved ? 'solved' : rec && rec.attempts > 0 ? 'tried' : '';
            return (
              <button
                type="button"
                key={p.number}
                className={`pnum ${status} ${p.number === current ? 'current' : ''}`}
                aria-current={p.number === current}
                title={`${p.number}${p.star ? '* — повышенная сложность' : ''}${s.disputed || s.missingBookAnswer ? ' — ответ пособия спорный' : ''}`}
                onClick={() => setCurrent(p.number)}
              >
                {p.number}{p.star ? '*' : ''}{(s.disputed || s.missingBookAnswer) && <span className="pnum-warn">!</span>}
              </button>
            );
          })}
        </nav>
        <article className="card problem-card">
          <BookProblemHeader p={problem} />
          <ProblemSolver
            key={problem.number}
            idPrefix={`book-${problem.number}`}
            content={solverContent(problem)}
            onAttempt={(ok) => update((s) => recordBookAttempt(s, problem.number, ok))}
          />
          <div className="row nav-row">
            <button type="button" className="btn" disabled={idx <= 0} onClick={() => setCurrent(list[idx - 1].number)}>← Предыдущая</button>
            <button type="button" className="btn" disabled={idx < 0 || idx >= list.length - 1} onClick={() => setCurrent(list[idx + 1].number)}>Следующая →</button>
          </div>
        </article>
      </div>
    </section>
  );
}
