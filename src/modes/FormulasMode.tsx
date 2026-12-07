import { useCallback, useMemo, useState } from 'react';
import { BoxHistogram, Flashcard } from '../components/Flashcard';
import { Formula } from '../components/RichText';
import { type TopicSelection, TopicFilter } from '../components/TopicFilter';
import { FORMULAS } from '../data/formulas';
import { topicById } from '../data/topics';
import { boxHistogram, boxOf, countLearned, pickNext, review } from '../lib/leitner';
import { useAppState } from '../state/AppStateContext';

export function FormulasMode() {
  const { state, update } = useAppState();
  const [topic, setTopic] = useState<TopicSelection>('all');
  const ids = useMemo(() => FORMULAS.filter((f) => topic === 'all' || f.topic === topic).map((f) => f.id), [topic]);
  const [currentId, setCurrentId] = useState<string | undefined>(() => pickNext(ids, state.formulaDeck, Math.random));
  const [flipped, setFlipped] = useState(false);

  const changeTopic = (t: TopicSelection) => {
    setTopic(t);
    const nextIds = FORMULAS.filter((f) => t === 'all' || f.topic === t).map((f) => f.id);
    setCurrentId(pickNext(nextIds, state.formulaDeck, Math.random));
    setFlipped(false);
  };

  const answer = useCallback((knew: boolean) => {
    if (!currentId) return;
    const deck = review(state.formulaDeck, currentId, knew);
    update((s) => ({ ...s, formulaDeck: review(s.formulaDeck, currentId, knew) }));
    setCurrentId(pickNext(ids, deck, Math.random, currentId));
    setFlipped(false);
  }, [currentId, ids, state.formulaDeck, update]);

  const flip = useCallback(() => setFlipped(true), []);
  const card = FORMULAS.find((f) => f.id === currentId);
  const counts = useMemo(() => {
    const c: Record<number, number> = {};
    for (const f of FORMULAS) c[f.topic] = (c[f.topic] ?? 0) + 1;
    return c;
  }, []);

  return (
    <section>
      <header className="mode-head">
        <h2>Формулы</h2>
        <p className="muted">Выучено {countLearned(ids, state.formulaDeck)} из {ids.length}. «Не знал» возвращает карточку в коробку 1, «знал» — переносит в следующую; карточки из младших коробок выпадают чаще.</p>
      </header>
      <TopicFilter value={topic} onChange={changeTopic} counts={counts} />
      {card ? (
        <Flashcard
          key={card.id}
          box={boxOf(state.formulaDeck, card.id)}
          flipped={flipped}
          onFlip={flip}
          onAnswer={answer}
          front={<>
            <div className="card-topic">{topicById(card.topic).short}</div>
            <div className="card-title">{card.front}</div>
          </>}
          back={<>
            <Formula tex={card.formula} />
            <p className="legend">{card.legend}</p>
          </>}
        />
      ) : <p className="muted">В этой теме нет карточек.</p>}
      <BoxHistogram hist={boxHistogram(ids, state.formulaDeck)} />
    </section>
  );
}
