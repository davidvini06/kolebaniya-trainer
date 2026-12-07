import { useState } from 'react';
import { type CheckResult, checkAnswer } from '../lib/checkAnswer';
import type { AnswerSpec } from '../lib/types';
import { AnswerFields, formatAnswer } from './AnswerFields';
import { Formula, RichText } from './RichText';

export interface SolverContent {
  answers: AnswerSpec[];
  hint: string;
  steps: string[];
  /** Ответ в общем виде: поля нет, студент сверяется сам. */
  symbolic?: { formula: string };
  /** Что показать рядом с правильным ответом (например, ответ пособия). */
  extraAnswerNote?: string;
}

/**
 * Поле ответа + «Проверить», «Подсказка», «Решение».
 * onAttempt вызывается при каждой проверке, где все поля распознаны.
 * Компонент нужно перемонтировать (key) при смене задачи.
 */
export function ProblemSolver({ content, onAttempt, idPrefix }: {
  content: SolverContent;
  onAttempt: (correct: boolean) => void;
  idPrefix: string;
}) {
  const [values, setValues] = useState<string[]>(() => content.answers.map(() => ''));
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [selfMarked, setSelfMarked] = useState<boolean | null>(null);

  const check = () => {
    const res = content.answers.map((spec, i) => checkAnswer(values[i] ?? '', spec));
    setResults(res);
    if (res.every((r) => r.status === 'correct' || r.status === 'wrong')) {
      onAttempt(res.every((r) => r.status === 'correct'));
    }
  };

  const allCorrect = results?.every((r) => r.status === 'correct');
  const anyEmpty = results?.some((r) => r.status === 'empty');

  return (
    <div className="solver">
      {content.symbolic ? (
        <div className="symbolic">
          <p className="muted">Ответ в этой задаче — в общем виде. Выведите формулу, затем откройте решение и сверьтесь.</p>
          {showSolution && selfMarked === null && (
            <div className="row">
              <span>Получилось?</span>
              <button type="button" className="btn ok" onClick={() => { setSelfMarked(true); onAttempt(true); }}>Да</button>
              <button type="button" className="btn bad" onClick={() => { setSelfMarked(false); onAttempt(false); }}>Нет</button>
            </div>
          )}
        </div>
      ) : (
        <>
          <AnswerFields
            idPrefix={idPrefix}
            answers={content.answers}
            values={values}
            onChange={(v) => { setValues(v); setResults(null); }}
            results={results}
            onSubmit={check}
          />
          {results && !anyEmpty && (
            <div className={`verdict ${allCorrect ? 'ok' : 'bad'}`} role="status">
              {allCorrect ? '✓ Верно' : '✗ Неверно — проверьте расчёт или откройте подсказку'}
            </div>
          )}
          {results && anyEmpty && <div className="verdict neutral" role="status">Заполните все поля</div>}
        </>
      )}

      <div className="row actions">
        {!content.symbolic && <button type="button" className="btn primary" onClick={check}>Проверить</button>}
        <button type="button" className="btn" aria-expanded={showHint} onClick={() => setShowHint((v) => !v)}>
          {showHint ? 'Скрыть подсказку' : 'Подсказка'}
        </button>
        <button type="button" className="btn" aria-expanded={showSolution} onClick={() => setShowSolution((v) => !v)}>
          {showSolution ? 'Скрыть решение' : 'Решение'}
        </button>
      </div>

      {showHint && (
        <div className="panel hint">
          <div className="panel-title">Подсказка</div>
          <RichText text={content.hint} block />
        </div>
      )}
      {showSolution && <SolutionSteps content={content} />}
    </div>
  );
}

export function SolutionSteps({ content }: { content: SolverContent }) {
  return (
    <div className="panel solution">
      <div className="panel-title">Решение</div>
      <ol className="steps">
        {content.steps.map((s, i) => <li key={i}><RichText text={s} /></li>)}
      </ol>
      <div className="final-answer">
        <span className="muted">Ответ: </span>
        {content.symbolic ? (
          <Formula tex={content.symbolic.formula} />
        ) : (
          content.answers.map((a, i) => (
            <span key={i} className="answer-chip">{a.label ? `${a.label}: ` : ''}{formatAnswer(a)}</span>
          ))
        )}
      </div>
      {content.extraAnswerNote && <div className="muted small">{content.extraAnswerNote}</div>}
    </div>
  );
}
