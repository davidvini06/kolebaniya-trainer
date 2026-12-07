import { useMemo, useState } from 'react';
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

let counter = 0;

function generate(pool: GeneratorTemplate[], rng: Rng, avoidId?: string): Generated {
  const candidates = pool.length > 1 && avoidId ? pool.filter((t) => t.id !== avoidId) : pool;
  const template = rng.pick(candidates);
  return { template, problem: template.make(rng), key: ++counter };
}

export function GeneratorMode() {
  const { state, update } = useAppState();
  const rng = useMemo(() => new Rng(Date.now() ^ Math.floor(Math.random() * 2 ** 31)), []);
  const [topic, setTopic] = useState<TopicSelection>('all');
  const [templateId, setTemplateId] = useState<string>('any');

  const templatesInTopic = useMemo(
    () => GENERATOR_TEMPLATES.filter((t) => topic === 'all' || t.topic === topic),
    [topic],
  );
  const pool = templateId === 'any' ? templatesInTopic : GENERATOR_TEMPLATES.filter((t) => t.id === templateId);
  const [current, setCurrent] = useState<Generated>(() => generate(GENERATOR_TEMPLATES, rng));

  const next = (p = pool) => setCurrent(generate(p, rng, current.template.id));

  const changeTopic = (t: TopicSelection) => {
    setTopic(t);
    setTemplateId('any');
    next(GENERATOR_TEMPLATES.filter((x) => t === 'all' || x.topic === t));
  };

  const changeTemplate = (id: string) => {
    setTemplateId(id);
    next(id === 'any' ? templatesInTopic : GENERATOR_TEMPLATES.filter((t) => t.id === id));
  };

  const counts = useMemo(() => {
    const c: Record<number, number> = {};
    for (const t of GENERATOR_TEMPLATES) c[t.topic] = (c[t.topic] ?? 0) + 1;
    return c;
  }, []);

  const topicStat = state.generator[current.template.topic];

  return (
    <section>
      <header className="mode-head">
        <h2>Генератор задач</h2>
        <p className="muted">Бесконечные задачи со случайными числами — {GENERATOR_TEMPLATES.length} типов. g = 9,8 м/с², c = 3·10⁸ м/с, ε₀ = 8,85·10⁻¹² Ф/м, μ₀ = 4π·10⁻⁷ Гн/м.</p>
      </header>
      <TopicFilter value={topic} onChange={changeTopic} counts={counts} />
      <div className="row">
        <label htmlFor="tpl" className="muted">Тип задачи:</label>
        <select id="tpl" className="select" value={templateId} onChange={(e) => changeTemplate(e.target.value)}>
          <option value="any">любой ({templatesInTopic.length})</option>
          {templatesInTopic.map((t) => <option key={t.id} value={t.id}>{plainTex(t.title)}</option>)}
        </select>
      </div>
      <article className="card problem-card">
        <div className="problem-head">
          <span className="tag">{topicById(current.template.topic).short}</span>
          <RichText className="muted small" text={current.template.title} />
          {topicStat && <span className="muted small push-right">в теме: {topicStat.correct} / {topicStat.attempts} верно</span>}
        </div>
        <RichText className="problem-text" text={current.problem.text} block />
        <ProblemSolver
          key={current.key}
          idPrefix={`gen-${current.key}`}
          content={current.problem}
          onAttempt={(ok) => update((s) => recordGeneratorAttempt(s, current.template.topic, ok))}
        />
        <div className="row nav-row">
          <button type="button" className="btn primary" onClick={() => next()}>Новая задача →</button>
        </div>
      </article>
    </section>
  );
}
