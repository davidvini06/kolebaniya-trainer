/** Описание рисунков к задачам. Рисует их components/ProblemFigure.tsx (SVG). */

export interface GraphPanel {
  xLabel: string;
  yLabel: string;
  /** Ломаная или гладкая кривая: точки [x, y]. */
  points: [number, number][];
  xRange: [number, number];
  yRange: [number, number];
  xTicks: number[];
  yTicks: number[];
  /** Буквенные подписи участков (как A, B, C… на графике Φ(t)). */
  intervals?: { from: number; to: number; label: string }[];
}

export type WireDir = 'in' | 'out';

export type Figure =
  | { type: 'graphs'; panels: GraphPanel[] }
  /** Сечения двух проводов на прямой с участками a, b, c, d. */
  | { type: 'wires'; dir1: WireDir; dir2: WireDir }
  /** Проводник LM на нитях в поле B (от нас / на нас). */
  | { type: 'rod'; field: WireDir }
  /** Заряд летит параллельно проводу с током. */
  | { type: 'wireCharge'; sign: '+' | '−'; sameDir: boolean };
