import { useMemo, useState } from 'react';
import { ProblemFigure } from '../components/ProblemFigure';
import { ProblemSolver } from '../components/ProblemSolver';
import { RichText } from '../components/RichText';
import { type TopicSelection, TopicFilter } from '../components/TopicFilter';
import { GENERATOR_TEMPLATES, type GeneratorTemplate } from '../data/generators';
import { topicById } from '../data/topics';
import { plainTex } from '../lib/format';
import { Rng } from '../lib/random';
import type { SolvedProblem } from '../lib/types';
import { recordGeneratorAttempt } from '../state/appState';
import { useAppState } from '../state/AppStateContext';

interface Generated {
  template: GeneratorTemplate;
  problem: SolvedProblem;
  key: number;
}

type TestSet = 'all' | 3 | 4 | 'variant';

let counter = 0;

function generate(pool: GeneratorTemplate[], rng: Rng, avoidId?: string): Generated {
  const candidates = pool.length > 1 && avoidId ? pool.filter((t) => t.id !== avoidId) : pool;
  const template = rng.pick(candidates);
  return { template, problem: template.make(rng), key: ++counter };
}

const KR3 = GENERATOR_TEMPLATES.filter((t) => t.kr === 3);
const KR4 = GENERATOR_TEMPLATES.filter((t) => t.kr === 4);

/**
 * Вариант как на контрольной: 3 задачи Теста №3 (разных типов, хотя бы одна по ЭМИ)
 * и 2 задачи Теста №4 (колебания + волна).
 */
export function makeKrVariant(rng: Rng): Generated[] {
  const emi = rng.pick(KR3.filter((t) => t.topic === 10));
  const mag = rng.shuffle(KR3.filter((t) => t.topic === 9)).slice(0, 2);
  const osc = rng.pick(KR4.filter((t) => t.topic === 1));
  const wave = rng.pick(KR4.filter((t) => t.topic === 4));
  return [...mag, emi, osc, wave].map((template) => ({ template, problem: template.make(rng), key: ++counter }));
}

function ProblemCard({ item, number }: { item: Generated; number?: number }) {
  const { state, update } = useAppState();
  const topicStat = state.generator[item.template.topic];
  return (
    <>
      <div className="problem-head">
        {number !== undefined && <span className="tag">{number}</span>}
        <span className="tag">{item.template.kr ? `Тест №${item.template.kr}` : topicById(item.template.topic).short}</span>
        <RichText className="muted small" text={item.template.title} />
        {topicStat && number === undefined && <span className="muted small push-right">в теме: {topicStat.correct} / {topicStat.attempts} верно</span>}
      </div>
      <RichText className="problem-text" text={item.problem.text} block />
      {item.problem.figure && <ProblemFigure figure={item.problem.figure} />}
      <ProblemSolver
        key={item.key}
        idPrefix={`gen-${item.key}`}
        content={item.problem}
        onAttempt={(ok) => update((s) => recordGeneratorAttempt(s, item.template.topic, ok))}
      />
    </>
  );
}

export function GeneratorMode() {
  const rng = useMemo(() => new Rng(Date.now() ^ Math.floor(Math.random() * 2 ** 31)), []);
  const [topic, setTopic] = useState<TopicSelection>('all');
  const [testSet, setTestSet] = useState<TestSet>('all');
  const [templateId, setTemplateId] = useState<string>('any');

  const inSet = (t: GeneratorTemplate, set: TestSet, tp: TopicSelection) =>
    (set === 'all' || set === 'variant' ? true : t.kr === set) && (tp === 'all' || t.topic === tp);

  const templatesInTopic = useMemo(() => GENERATOR_TEMPLATES.filter((t) => inSet(t, testSet, topic)), [topic, testSet]);
  const pool = templateId === 'any' ? templatesInTopic : GENERATOR_TEMPLATES.filter((t) => t.id === templateId);
  const [current, setCurrent] = useState<Generated>(() => generate(GENERATOR_TEMPLATES, rng));
  const [variant, setVariant] = useState<Generated[]>(() => makeKrVariant(rng));

  const next = (p = pool) => setCurrent(generate(p.length ? p : GENERATOR_TEMPLATES, rng, current.template.id));

  const changeTopic = (t: TopicSelection) => {
    setTopic(t);
    setTemplateId('any');
    next(GENERATOR_TEMPLATES.filter((x) => inSet(x, testSet, t)));
  };

  const changeSet = (set: TestSet) => {
    setTestSet(set);
    setTemplateId('any');
    if (set === 'variant') {
      setVariant(makeKrVariant(rng));
      return;
    }
    // фильтр теста сбрасывает тему, чтобы не получить пустой список
    setTopic('all');
    next(GENERATOR_TEMPLATES.filter((x) => inSet(x, set, 'all')));
  };

  const changeTemplate = (id: string) => {
    setTemplateId(id);
    next(id === 'any' ? templatesInTopic : GENERATOR_TEMPLATES.filter((t) => t.id === id));
  };

  const counts = useMemo(() => {
    const c: Record<number, number> = {};
    for (const t of GENERATOR_TEMPLATES) if (testSet === 'all' || testSet === 'variant' || t.kr === testSet) c[t.topic] = (c[t.topic] ?? 0) + 1;
    return c;
  }, [testSet]);

  const sets: { id: TestSet; label: string }[] = [
    { id: 'all', label: `Все типы (${GENERATOR_TEMPLATES.length})` },
    { id: 3, label: `Тест №3 · магнетизм (${KR3.length})` },
    { id: 4, label: `Тест №4 · колебания и волны (${KR4.length})` },
    { id: 'variant', label: 'Вариант КР целиком' },
  ];

  return (
    <section>
      <header className="mode-head">
        <h2>Генератор задач</h2>
        <p className="muted">Бесконечные задачи со случайными числами — {GENERATOR_TEMPLATES.length} типов. g = 9,8 м/с², c = 3·10⁸ м/с, ε₀ = 8,85·10⁻¹² Ф/м, μ₀ = 4π·10⁻⁷ Гн/м, e = 1,6·10⁻¹⁹ Кл, mₑ = 9,1·10⁻³¹ кг.</p>
      </header>
      <div className="seg kr-sets" role="radiogroup" aria-label="Набор задач">
        {sets.map((s) => (
          <button key={String(s.id)} type="button" role="radio" aria-checked={testSet === s.id} className={testSet === s.id ? 'seg-btn active' : 'seg-btn'} onClick={() => changeSet(s.id)}>
            {s.label}
          </button>
        ))}
      </div>

      {testSet === 'variant' ? (
        <div className="kr-variant">
          <p className="muted">Как на контрольной: задачи 1–3 — Тест №3 «Магнитное поле и электромагнитная индукция», 4–5 — Тест №4 «Колебания и волны».</p>
          {variant.map((item, i) => (
            <article className="card problem-card" key={item.key}>
              <ProblemCard item={item} number={i + 1} />
            </article>
          ))}
          <div className="row nav-row">
            <button type="button" className="btn primary" onClick={() => { setVariant(makeKrVariant(rng)); window.scrollTo(0, 0); }}>Новый вариант →</button>
          </div>
        </div>
      ) : (
        <>
          <TopicFilter value={topic} onChange={changeTopic} counts={counts} />
          <div className="row">
            <label htmlFor="tpl" className="muted">Тип задачи:</label>
            <select id="tpl" className="select" value={templateId} onChange={(e) => changeTemplate(e.target.value)}>
              <option value="any">любой ({templatesInTopic.length})</option>
              {templatesInTopic.map((t) => <option key={t.id} value={t.id}>{plainTex(t.title)}</option>)}
            </select>
          </div>
          <article className="card problem-card">
            <ProblemCard item={current} />
            <div className="row nav-row">
              <button type="button" className="btn primary" onClick={() => next()}>Новая задача →</button>
            </div>
          </article>
        </>
      )}
    </section>
  );
}
