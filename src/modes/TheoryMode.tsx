import { useCallback, useMemo, useState } from 'react';
import { BoxHistogram, Flashcard } from '../components/Flashcard';
import { RichText } from '../components/RichText';
import { type TopicSelection, TopicFilter } from '../components/TopicFilter';
import { THEORY, type TheoryQuestion } from '../data/theory';
import { topicById } from '../data/topics';
import { boxHistogram, boxOf, countLearned, pickNext, review } from '../lib/leitner';
import { useAppState } from '../state/AppStateContext';

export function TheoryPlan({ q }: { q: TheoryQuestion }) {
  return (
    <ol className="plan">
      {q.plan.map((p, i) => <li key={i}><RichText text={p} /></li>)}
    </ol>
  );
}

export function TheoryMode() {
  const { state, update } = useAppState();
  const [topic, setTopic] = useState<TopicSelection>('all');
  const ids = useMemo(() => THEORY.filter((q) => topic === 'all' || q.topic === topic).map((q) => String(q.number)), [topic]);
  const [currentId, setCurrentId] = useState<string | undefined>(() => pickNext(ids, state.theoryDeck, Math.random));
  const [flipped, setFlipped] = useState(false);

  const changeTopic = (t: TopicSelection) => {
    setTopic(t);
    const nextIds = THEORY.filter((q) => t === 'all' || q.topic === t).map((q) => String(q.number));
    setCurrentId(pickNext(nextIds, state.theoryDeck, Math.random));
    setFlipped(false);
  };

  const answer = useCallback((knew: boolean) => {
    if (!currentId) return;
    const deck = review(state.theoryDeck, currentId, knew);
    update((s) => ({ ...s, theoryDeck: review(s.theoryDeck, currentId, knew) }));
    setCurrentId(pickNext(ids, deck, Math.random, currentId));
    setFlipped(false);
  }, [currentId, ids, state.theoryDeck, update]);

  const flip = useCallback(() => setFlipped(true), []);
  const q = THEORY.find((x) => String(x.number) === currentId);
  const counts = useMemo(() => {
    const c: Record<number, number> = {};
    for (const x of THEORY) c[x.topic] = (c[x.topic] ?? 0) + 1;
    return c;
  }, []);

  return (
    <section>
      <header className="mode-head">
        <h2>Теория</h2>
        <p className="muted">Вопросы {THEORY[0].number}–{THEORY[THEORY.length - 1].number} из пособия. Проговорите ответ, затем сверьтесь с планом. Выучено {countLearned(ids, state.theoryDeck)} из {ids.length}.</p>
      </header>
      <TopicFilter value={topic} onChange={changeTopic} counts={counts} />
      {q ? (
        <Flashcard
          key={q.number}
          box={boxOf(state.theoryDeck, String(q.number))}
          flipped={flipped}
          onFlip={flip}
          onAnswer={answer}
          revealLabel="Показать план ответа"
          knowLabels={['Не знаю', 'Знаю']}
          front={<>
            <div className="card-topic">Вопрос {q.number}{q.star ? '*' : ''} · {topicById(q.topic).short}</div>
            <div className="card-title">{q.question}</div>
          </>}
          back={<TheoryPlan q={q} />}
        />
      ) : <p className="muted">В этой теме нет вопросов.</p>}
      <BoxHistogram hist={boxHistogram(ids, state.theoryDeck)} />
    </section>
  );
}
