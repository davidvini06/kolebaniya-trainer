import { useEffect, useState } from 'react';
import { AnswerFields } from '../components/AnswerFields';
import { BookProblemHeader, bookSolution, solverContent } from '../components/BookProblemView';
import { SolutionSteps } from '../components/ProblemSolver';
import { problemByNumber } from '../data/problems';
import { THEORY } from '../data/theory';
import { checkAnswer } from '../lib/checkAnswer';
import { EXAM_DURATION_MS, EXAM_PROBLEM_COUNT, makeExamVariant } from '../lib/exam';
import { clock } from '../lib/format';
import { review } from '../lib/leitner';
import { Rng } from '../lib/random';
import { type AppState, type ExamState, recordBookAttempt } from '../state/appState';
import { useAppState } from '../state/AppStateContext';
import { TheoryPlan } from './TheoryMode';

function gradeProblem(exam: ExamState, n: number): boolean {
  const s = bookSolution(n);
  const inputs = exam.inputs[n] ?? [];
  return s.answers.every((spec, i) => checkAnswer(inputs[i] ?? '', spec).status === 'correct');
}

function finishExam(s: AppState, at: number): AppState {
  const exam = s.exam;
  if (!exam || exam.finishedAt) return s;
  let next = s;
  let correct = 0;
  for (const n of exam.problemNumbers) {
    const ok = gradeProblem(exam, n);
    if (ok) correct++;
    // пропущенную задачу в КР считаем нерешённой, но в статистику тем попыткой не пишем
    const answered = (exam.inputs[n] ?? []).some((v) => v.trim() !== '');
    if (answered) next = recordBookAttempt(next, n, ok);
  }
  return {
    ...next,
    exam: { ...exam, finishedAt: at },
    examHistory: [...next.examHistory, { finishedAt: at, correct, total: exam.problemNumbers.length }].slice(-20),
  };
}

export function ExamMode() {
  const { state } = useAppState();
  const exam = state.exam;
  if (!exam) return <ExamStart />;
  return exam.finishedAt ? <ExamReview exam={exam} /> : <ExamRunning exam={exam} />;
}

function ExamStart() {
    const { state, update } = useAppState();
    const start = () => {
      const v = makeExamVariant(new Rng(Date.now()));
      update((s) => ({
        ...s,
        exam: { startedAt: Date.now(), problemNumbers: v.problemNumbers, theoryNumber: v.theoryNumber, inputs: {}, finishedAt: null, theorySelf: null },
      }));
    };
    return (
      <section>
        <header className="mode-head">
          <h2>Пробная КР</h2>
          <p className="muted">Случайный вариант: {EXAM_PROBLEM_COUNT} задач из разных тем (одна со звёздочкой) и 1 теоретический вопрос. На всё — 60 минут. Подсказок нет; разбор с решениями — после сдачи. Вариант сохраняется: можно закрыть вкладку и вернуться.</p>
        </header>
        <button type="button" className="btn primary big" onClick={start}>Начать вариант</button>
        {state.examHistory.length > 0 && (
          <div className="card">
            <div className="panel-title">Прошлые попытки</div>
            <ul className="history">
              {[...state.examHistory].reverse().map((h, i) => (
                <li key={i}>
                  <span>{new Date(h.finishedAt).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</span>
                  <span className={h.correct / h.total >= 0.6 ? 'ok-text' : 'bad-text'}>{h.correct} / {h.total}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    );
}

function ExamRunning({ exam }: { exam: ExamState }) {
  const { update } = useAppState();
  const [now, setNow] = useState(Date.now());
  const [confirmFinish, setConfirmFinish] = useState(false);
  const remaining = exam.startedAt + EXAM_DURATION_MS - now;

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (remaining <= 0) update((s) => finishExam(s, exam.startedAt + EXAM_DURATION_MS));
  }, [remaining, exam.startedAt, update]);

  const theory = THEORY.find((q) => q.number === exam.theoryNumber)!;

  return (
    <section>
      <div className={`timer ${remaining < 5 * 60 * 1000 ? 'urgent' : ''}`} role="timer" aria-label="Осталось времени">
        ⏱ {clock(remaining / 1000)}
      </div>
      <header className="mode-head">
        <h2>Пробная КР</h2>
        <p className="muted">Решайте на черновике, вписывайте числовые ответы. Ответы сохраняются автоматически.</p>
      </header>
      {exam.problemNumbers.map((n, i) => {
        const p = problemByNumber(n)!;
        const s = bookSolution(n);
        return (
          <article className="card problem-card" key={n}>
            <div className="exam-index">Задача {i + 1}</div>
            <BookProblemHeader p={p} />
            <AnswerFields
              idPrefix={`exam-${n}`}
              answers={s.answers}
              values={exam.inputs[n] ?? s.answers.map(() => '')}
              onChange={(values) => update((st) => (st.exam ? { ...st, exam: { ...st.exam, inputs: { ...st.exam.inputs, [n]: values } } } : st))}
            />
          </article>
        );
      })}
      <article className="card">
        <div className="exam-index">Теоретический вопрос</div>
        <div className="problem-head"><span className="problem-number">Вопрос {theory.number}{theory.star ? '*' : ''}</span></div>
        <p className="problem-text">{theory.question}</p>
        <p className="muted small">Ответьте письменно на листе. План ответа откроется после сдачи — тогда оцените себя.</p>
      </article>
      <div className="row actions">
        {confirmFinish ? (
          <>
            <span>Сдать работу? Изменить ответы будет нельзя.</span>
            <button type="button" className="btn primary" onClick={() => update((s) => finishExam(s, Date.now()))}>Да, сдать</button>
            <button type="button" className="btn" onClick={() => setConfirmFinish(false)}>Отмена</button>
          </>
        ) : (
          <button type="button" className="btn primary big" onClick={() => setConfirmFinish(true)}>Сдать работу</button>
        )}
      </div>
    </section>
  );
}

function ExamReview({ exam }: { exam: ExamState }) {
  const { update } = useAppState();
  const theory = THEORY.find((q) => q.number === exam.theoryNumber)!;
  const graded = exam.problemNumbers.map((n) => ({ n, ok: gradeProblem(exam, n) }));
  const correct = graded.filter((g) => g.ok).length;
  const spentMin = Math.round(((exam.finishedAt ?? exam.startedAt) - exam.startedAt) / 60000);

  const markTheory = (knew: boolean) => update((s) => (s.exam
    ? { ...s, exam: { ...s.exam, theorySelf: knew ? 'know' : 'dont' }, theoryDeck: review(s.theoryDeck, String(exam.theoryNumber), knew) }
    : s));

  return (
    <section>
      <header className="mode-head">
        <h2>Разбор пробной КР</h2>
        <p className={`score ${correct / graded.length >= 0.6 ? 'ok-text' : 'bad-text'}`}>Задачи: {correct} из {graded.length} · затрачено {spentMin} мин</p>
      </header>
      {graded.map(({ n, ok }, i) => {
        const p = problemByNumber(n)!;
        const s = bookSolution(n);
        const inputs = exam.inputs[n] ?? [];
        return (
          <article className={`card problem-card ${ok ? 'border-ok' : 'border-bad'}`} key={n}>
            <div className="exam-index">Задача {i + 1} — {ok ? '✓ верно' : '✗ неверно'}</div>
            <BookProblemHeader p={p} />
            <div className="your-answer">
              Ваш ответ: {s.answers.map((a, j) => (
                <span key={j} className="answer-chip">{a.label ? `${a.label}: ` : ''}{inputs[j]?.trim() || '—'} {a.unit}</span>
              ))}
            </div>
            <SolutionSteps content={solverContent(p)} />
          </article>
        );
      })}
      <article className="card">
        <div className="exam-index">Теоретический вопрос {theory.number}</div>
        <p className="problem-text">{theory.question}</p>
        <div className="panel"><div className="panel-title">План ответа</div><TheoryPlan q={theory} /></div>
        {exam.theorySelf ? (
          <p className="muted">Самооценка: {exam.theorySelf === 'know' ? 'знаю ✓' : 'не знаю ✗'}</p>
        ) : (
          <div className="row actions">
            <span>Ваш ответ совпал с планом?</span>
            <button type="button" className="btn bad" onClick={() => markTheory(false)}>✗ Не знаю</button>
            <button type="button" className="btn ok" onClick={() => markTheory(true)}>✓ Знаю</button>
          </div>
        )}
      </article>
      <button type="button" className="btn primary big" onClick={() => update((s) => ({ ...s, exam: null }))}>Новый вариант</button>
    </section>
  );
}
