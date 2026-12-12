import { useEffect, useState, type ReactElement } from 'react';
import { Formula, RichText } from '../components/RichText';
import { topicById } from '../data/topics';
import { CHAPTERS, type Block, type Chapter, type SimId } from '../learn/chapters';
import { DampedSim } from '../learn/sims/DampedSim';
import { EMWaveSim } from '../learn/sims/EMWaveSim';
import { GratingSim } from '../learn/sims/GratingSim';
import { InductionSim } from '../learn/sims/InductionSim';
import { LorentzSim } from '../learn/sims/LorentzSim';
import { RodSim } from '../learn/sims/RodSim';
import { WiresSim } from '../learn/sims/WiresSim';
import { InterferenceSim } from '../learn/sims/InterferenceSim';
import { PendulumSim } from '../learn/sims/PendulumSim';
import { PolarizationSim } from '../learn/sims/PolarizationSim';
import { SpringSim } from '../learn/sims/SpringSim';
import { WaveSim } from '../learn/sims/WaveSim';
import { useAppState } from '../state/AppStateContext';

const SIMS: Record<SimId, () => ReactElement> = {
  spring: SpringSim,
  pendulum: PendulumSim,
  damped: DampedSim,
  wave: WaveSim,
  emwave: EMWaveSim,
  interference: InterferenceSim,
  grating: GratingSim,
  polarization: PolarizationSim,
  lorentz: LorentzSim,
  wires: WiresSim,
  rod: RodSim,
  induction: InductionSim,
};

const LAST_KEY = 'kolebaniya-trainer:learn-chapter';

function readLast(): string {
  try {
    const id = localStorage.getItem(LAST_KEY);
    return CHAPTERS.some((c) => c.id === id) ? id! : CHAPTERS[0].id;
  } catch {
    return CHAPTERS[0].id;
  }
}

const TIP_META = {
  hack: { icon: '💡', title: 'Лайфхак' },
  trap: { icon: '⚠️', title: 'Ловушка' },
  idea: { icon: '🧠', title: 'Фишка' },
} as const;

function Derivation({ title, steps }: { title: string; steps: string[] }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(1);
  return (
    <div className={`derive ${open ? 'open' : ''}`}>
      <button type="button" className="derive-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="derive-icon">{open ? '▾' : '▸'}</span>
        <span className="derive-kicker">Вывод</span> {title}
      </button>
      {open && (
        <div className="derive-body">
          <ol className="steps">
            {steps.slice(0, shown).map((s, i) => <li key={i} className="derive-step"><RichText text={s} /></li>)}
          </ol>
          <div className="row">
            {shown < steps.length ? (
              <>
                <button type="button" className="btn primary small-btn" onClick={() => setShown((n) => n + 1)}>Следующий шаг ({shown}/{steps.length})</button>
                <button type="button" className="btn small-btn" onClick={() => setShown(steps.length)}>Показать всё</button>
              </>
            ) : (
              <button type="button" className="btn small-btn" onClick={() => setShown(1)}>↺ С начала</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'h':
      return <h3 className="learn-h">{block.text}</h3>;
    case 'text':
      return <RichText className="learn-text" text={block.text} block />;
    case 'formula':
      return (
        <div className="learn-formula">
          <Formula tex={block.tex} />
          {block.caption && <RichText className="learn-caption" text={block.caption} block />}
        </div>
      );
    case 'derive':
      return <Derivation title={block.title} steps={block.steps} />;
    case 'tip': {
      const meta = TIP_META[block.kind];
      return (
        <aside className={`learn-tip ${block.kind}`}>
          <span className="tip-icon" aria-hidden>{meta.icon}</span>
          <div><div className="tip-title">{meta.title}</div><RichText text={block.text} block /></div>
        </aside>
      );
    }
    case 'sim': {
      const Sim = SIMS[block.sim];
      return <Sim />;
    }
    case 'summary':
      return (
        <div className="learn-summary">
          <div className="panel-title">Шпаргалка главы</div>
          <div className="summary-grid">
            {block.items.map((it, i) => (
              <div className="summary-item" key={i}>
                <Formula tex={it.tex} display={false} />
                <span className="muted small">{it.label}</span>
              </div>
            ))}
          </div>
        </div>
      );
  }
}

function ChapterView({ chapter, index, onGo }: { chapter: Chapter; index: number; onGo: (id: string) => void }) {
  const { state, update } = useAppState();
  const done = state.learnDone.includes(chapter.id);
  const prev = CHAPTERS[index - 1];
  const next = CHAPTERS[index + 1];
  const toggleDone = () => update((s) => ({
    ...s,
    learnDone: done ? s.learnDone.filter((x) => x !== chapter.id) : [...s.learnDone, chapter.id],
  }));
  const go = (hash: string) => { window.location.hash = hash; };

  return (
    <article className="chapter">
      <header className="chapter-head">
        <div className="card-topic">Глава {index + 1} · тема {chapter.topic}</div>
        <h2>{chapter.title}</h2>
        <p className="chapter-tagline">{chapter.tagline}</p>
      </header>
      {chapter.blocks.map((b, i) => <BlockView key={`${chapter.id}-${i}`} block={b} />)}

      <div className="chapter-end">
        <button type="button" className={`btn big ${done ? 'ok' : 'primary'}`} onClick={toggleDone}>
          {done ? '✓ Глава разобрана' : 'Я разобрался — отметить главу'}
        </button>
        <div className="row">
          <span className="muted">Закрепить тему «{topicById(chapter.topic).short}»:</span>
          <button type="button" className="btn small-btn" onClick={() => go('formulas')}>Формулы</button>
          <button type="button" className="btn small-btn" onClick={() => go('problems')}>Задачи</button>
          <button type="button" className="btn small-btn" onClick={() => go('generator')}>Генератор</button>
        </div>
        <div className="row nav-row">
          <button type="button" className="btn" disabled={!prev} onClick={() => prev && onGo(prev.id)}>← {prev ? prev.title : ''}</button>
          <button type="button" className="btn" disabled={!next} onClick={() => next && onGo(next.id)}>{next ? next.title : ''} →</button>
        </div>
      </div>
    </article>
  );
}

export function LearnMode() {
  const { state } = useAppState();
  const [current, setCurrent] = useState(readLast);
  const index = CHAPTERS.findIndex((c) => c.id === current);
  const chapter = CHAPTERS[index];

  const go = (id: string) => {
    setCurrent(id);
    try { localStorage.setItem(LAST_KEY, id); } catch { /* не критично */ }
    window.scrollTo(0, 0);
  };

  useEffect(() => { document.title = `${chapter.title} — Учебник`; return () => { document.title = 'Колебания и волны — тренажёр к КР'; }; }, [chapter.title]);

  return (
    <section className="learn">
      <header className="mode-head">
        <h2>Учебник</h2>
        <p className="muted">Коротко и по делу: объяснение, выводы формул по шагам и 3D-модели, которые можно крутить. Разобрано глав: {state.learnDone.length} из {CHAPTERS.length}.</p>
      </header>
      <nav className="chapter-nav" aria-label="Главы">
        {CHAPTERS.map((c, i) => (
          <button
            type="button"
            key={c.id}
            className={`chapter-chip ${c.id === current ? 'active' : ''} ${state.learnDone.includes(c.id) ? 'done' : ''}`}
            aria-current={c.id === current}
            onClick={() => go(c.id)}
          >
            <span className="chapter-num">{state.learnDone.includes(c.id) ? '✓' : i + 1}</span>
            {c.title}
          </button>
        ))}
      </nav>
      <ChapterView key={chapter.id} chapter={chapter} index={index} onGo={go} />
    </section>
  );
}
