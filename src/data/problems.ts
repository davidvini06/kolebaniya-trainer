import type { BookProblem } from '../lib/types';
import rawProblems from './problems.json';

export const BOOK_PROBLEMS: BookProblem[] = rawProblems as BookProblem[];

export function problemByNumber(n: number): BookProblem | undefined {
  return BOOK_PROBLEMS.find((p) => p.number === n);
}
