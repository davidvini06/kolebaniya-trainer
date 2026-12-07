import { useState } from 'react';
import { FORMULAS } from '../data/formulas';
import { CHAPTERS } from '../learn/chapters';
import { BOOK_PROBLEMS } from '../data/problems';
import { THEORY } from '../data/theory';
import { TOPICS, type TopicId } from '../data/topics';
import { countLearned } from '../lib/leitner';
import type { AppState } from '../state/appState';
import { useAppState } from '../state/AppStateContext';

/** Тема слабая, если по ней ≥ 3 попыток и верных меньше 60 %. */
export const WEAK_ACCURACY = 0.6;
export const WEAK_MIN_ATTEMPTS = 3;

export interface TopicProgress {
  topic: TopicId;
  attempts: number;
  correct: number;
  accuracy: number | null;
  solved: number;
  problemsTotal: number;
  formulasLearned: number;
  formulasTotal: number;
  theoryLearned: number;
  theoryTotal: number;
  weak: boolean;
}

export function topicProgress(state: AppState, topic: TopicId): TopicProgress {
  const problems = BOOK_PROBLEMS.filter((p) => p.topic === topic);
  let attempts = 0;
  let correct = 0;
  let solved = 0;
  for (const p of problems) {
    const rec = state.problems[p.number];
    if (!rec) continue;
    attempts += rec.attempts;
    correct += rec.correct;
    if (rec.solved) solved++;
  }
  const gen = state.generator[topic];
  attempts += gen?.attempts ?? 0;
  correct += gen?.correct ?? 0;
  const accuracy = attempts > 0 ? correct / attempts : null;
  const formulaIds = FORMULAS.filter((f) => f.topic === topic).map((f) => f.id);
  const theoryIds = THEORY.filter((q) => q.topic === topic).map((q) => String(q.number));
  return {
    topic,
    attempts,
    correct,
    accuracy,
    solved,
    problemsTotal: problems.length,
    formulasLearned: countLearned(formulaIds, state.formulaDeck),
    formulasTotal: formulaIds.length,
    theoryLearned: countLearned(theoryIds, state.theoryDeck),
    theoryTotal: theoryIds.length,
    weak: accuracy !== null && attempts >= WEAK_MIN_ATTEMPTS && accuracy < WEAK_ACCURACY,
  };
}

function Bar({ value, total }: { value: number; total: number }) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <div className="bar" title={`${value} из ${total}`}>
      <div className="bar-fill" style={{ width: `${pct}%` }} />
      <span className="bar-text">{value} / {total}</span>
    </div>
  );
}

export function ProgressMode() {
  const { state, reset, saveFailed } = useAppState();
  const [confirmReset, setConfirmReset] = useState(false);
  const rows = TOPICS.map((t) => ({ t, p: topicProgress(state, t.id) }));
  const weak = rows.filter((r) => r.p.weak);
  const untouched = rows.filter((r) => r.p.attempts === 0);

  return (
    <section>
      <header className="mode-head">
        <h2>Прогресс</h2>
        {saveFailed && <div className="warning">Браузер не даёт сохранять данные (приватный режим?) — прогресс пропадёт после перезагрузки.</div>}
      </header>

      <div className="summary">
        {weak.length > 0 ? (
          <div className="warning"><strong>Слабые темы:</strong> {weak.map((r) => r.t.short).join(', ')} — верных ответов меньше {WEAK_ACCURACY * 100} %.</div>
        ) : (
          <div className="muted">Слабых тем пока нет (тема считается слабой при {WEAK_MIN_ATTEMPTS}+ попытках и &lt; {WEAK_ACCURACY * 100} % верных).</div>
        )}
        {untouched.length > 0 && <div className="muted small">Ещё не решали: {untouched.map((r) => r.t.short).join(', ')}.</div>}
      </div>

      <div className="table-wrap">
        <table className="progress-table">
          <thead>
            <tr>
              <th>Тема</th>
              <th>Верных</th>
              <th>Задачи пособия</th>
              <th>Формулы</th>
              <th>Теория</th>
              <th>Учебник</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ t, p }) => (
              <tr key={t.id} className={p.weak ? 'weak' : ''}>
                <td><span className="topic-num">{t.id}.</span> {t.title}{p.weak && <span className="tag bad-tag">слабая</span>}</td>
                <td className="num">
                  {p.accuracy === null ? <span className="muted">—</span> : <><strong>{Math.round(p.accuracy * 100)} %</strong><div className="muted small">{p.correct} из {p.attempts}</div></>}
                </td>
                <td><Bar value={p.solved} total={p.problemsTotal} /></td>
                <td><Bar value={p.formulasLearned} total={p.formulasTotal} /></td>
                <td><Bar value={p.theoryLearned} total={p.theoryTotal} /></td>
                <td className="center">{CHAPTERS.some((c) => c.topic === t.id && state.learnDone.includes(c.id)) ? <span className="ok-text">✓</span> : <span className="muted">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">«Верных» — доля верных проверок по задачам пособия, генератору и пробной КР вместе. Формула или вопрос считаются выученными, когда дошли до коробки 5.</p>

      <div className="row actions">
        {confirmReset ? (
          <>
            <span>Стереть весь прогресс? Это нельзя отменить.</span>
            <button type="button" className="btn bad" onClick={() => { reset(); setConfirmReset(false); }}>Да, сбросить</button>
            <button type="button" className="btn" onClick={() => setConfirmReset(false)}>Отмена</button>
          </>
        ) : (
          <button type="button" className="btn" onClick={() => setConfirmReset(true)}>Сбросить прогресс</button>
        )}
      </div>
    </section>
  );
}
