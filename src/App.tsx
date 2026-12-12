import { useEffect, useState } from 'react';
import { ExamMode } from './modes/ExamMode';
import { FormulasMode } from './modes/FormulasMode';
import { GeneratorMode } from './modes/GeneratorMode';
import { LearnMode } from './modes/LearnMode';
import { ProblemsMode } from './modes/ProblemsMode';
import { ProgressMode } from './modes/ProgressMode';
import { TheoryMode } from './modes/TheoryMode';
import { useAppState } from './state/AppStateContext';

const MODES = [
  { id: 'learn', label: 'Учебник', icon: '§', Component: LearnMode },
  { id: 'formulas', label: 'Формулы', icon: 'ƒ', Component: FormulasMode },
  { id: 'problems', label: 'Задачи', icon: '№', Component: ProblemsMode },
  { id: 'generator', label: 'Генератор', icon: '⟳', Component: GeneratorMode },
  { id: 'theory', label: 'Теория', icon: '?', Component: TheoryMode },
  { id: 'exam', label: 'Пробная КР', icon: '⏱', Component: ExamMode },
  { id: 'progress', label: 'Прогресс', icon: '▤', Component: ProgressMode },
] as const;

type ModeId = (typeof MODES)[number]['id'];

function modeFromHash(): ModeId {
  const h = window.location.hash.slice(1);
  return MODES.some((m) => m.id === h) ? (h as ModeId) : 'learn';
}

export function App() {
  const [mode, setMode] = useState<ModeId>(modeFromHash);
  const { state } = useAppState();
  const examRunning = state.exam !== null && state.exam.finishedAt === null;

  useEffect(() => {
    const onHash = () => setMode(modeFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (id: ModeId) => {
    // replaceState: в офлайн-файле (file://) смена hash не должна плодить историю
    try { window.history.replaceState(null, '', `#${id}`); } catch { /* file:// в некоторых браузерах */ }
    setMode(id);
    window.scrollTo(0, 0);
  };

  const Current = MODES.find((m) => m.id === mode)!.Component;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">∿</span>
          <div>
            <div className="brand-title">Колебания и волны</div>
            <div className="brand-sub">тренажёр к КР · задачи 168–241 · Тесты №3 и №4</div>
          </div>
        </div>
        <nav className="tabs" aria-label="Режимы">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`tab ${mode === m.id ? 'active' : ''}`}
              aria-current={mode === m.id ? 'page' : undefined}
              onClick={() => go(m.id)}
            >
              <span className="tab-icon" aria-hidden>{m.icon}</span>
              <span className="tab-label">{m.label}</span>
              {m.id === 'exam' && examRunning && <span className="dot" title="Идёт пробная КР" />}
            </button>
          ))}
        </nav>
      </header>
      <main className="content">
        <Current />
      </main>
    </div>
  );
}
