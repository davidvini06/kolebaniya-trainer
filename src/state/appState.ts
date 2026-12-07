import type { TopicId } from '../data/topics';
import type { Deck } from '../lib/leitner';

export interface Stat {
  attempts: number;
  correct: number;
}

export interface ProblemRecord extends Stat {
  solved: boolean;
}

export interface ExamState {
  startedAt: number;
  problemNumbers: number[];
  theoryNumber: number;
  /** Ввод по задачам: номер → значения полей. */
  inputs: Record<string, string[]>;
  finishedAt: number | null;
  theorySelf: 'know' | 'dont' | null;
}

export interface ExamResult {
  finishedAt: number;
  correct: number;
  total: number;
}

export interface AppState {
  version: 1;
  formulaDeck: Deck;
  theoryDeck: Deck;
  problems: Record<string, ProblemRecord>;
  generator: Partial<Record<TopicId, Stat>>;
  exam: ExamState | null;
  examHistory: ExamResult[];
  /** id глав «Учебника», отмеченных как разобранные. */
  learnDone: string[];
}

export const STORAGE_KEY = 'kolebaniya-trainer:v1';

export function emptyState(): AppState {
  return { version: 1, formulaDeck: {}, theoryDeck: {}, problems: {}, generator: {}, exam: null, examHistory: [], learnDone: [] };
}

/** Объединяет сохранённое состояние с пустым — на случай старых или повреждённых данных. */
export function restoreState(saved: unknown): AppState {
  const base = emptyState();
  if (!saved || typeof saved !== 'object' || (saved as AppState).version !== 1) return base;
  const s = saved as Partial<AppState>;
  return {
    version: 1,
    formulaDeck: s.formulaDeck ?? base.formulaDeck,
    theoryDeck: s.theoryDeck ?? base.theoryDeck,
    problems: s.problems ?? base.problems,
    generator: s.generator ?? base.generator,
    exam: s.exam ?? null,
    examHistory: Array.isArray(s.examHistory) ? s.examHistory : [],
    learnDone: Array.isArray(s.learnDone) ? s.learnDone.filter((x) => typeof x === 'string') : [],
  };
}

export function recordBookAttempt(state: AppState, number: number, correct: boolean): AppState {
  const prev = state.problems[number] ?? { attempts: 0, correct: 0, solved: false };
  return {
    ...state,
    problems: {
      ...state.problems,
      [number]: { attempts: prev.attempts + 1, correct: prev.correct + (correct ? 1 : 0), solved: prev.solved || correct },
    },
  };
}

export function recordGeneratorAttempt(state: AppState, topic: TopicId, correct: boolean): AppState {
  const prev = state.generator[topic] ?? { attempts: 0, correct: 0 };
  return {
    ...state,
    generator: { ...state.generator, [topic]: { attempts: prev.attempts + 1, correct: prev.correct + (correct ? 1 : 0) } },
  };
}
