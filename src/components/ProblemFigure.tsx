import type { Figure, GraphPanel, WireDir } from '../lib/figures';

/** Подпись деления: 0,15 · 30 · −5 (запятая, без хвостов). */
function tick(v: number): string {
  const s = Number(v.toPrecision(4)).toString().replace('.', ',');
  return s.startsWith('-') ? `−${s.slice(1)}` : s;
}

const W = 340;
const H = 220;
const PAD = { l: 46, r: 16, t: 22, b: 30 };

function Graph({ p }: { p: GraphPanel }) {
  const [x0, x1] = p.xRange;
  const [y0, y1] = p.yRange;
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const X = (x: number) => PAD.l + ((x - x0) / (x1 - x0)) * iw;
  const Y = (y: number) => PAD.t + (1 - (y - y0) / (y1 - y0)) * ih;
  const path = p.points.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
  const zeroY = y0 <= 0 && y1 >= 0 ? Y(0) : Y(y0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="fig-graph" role="img" aria-label={`график ${p.yLabel} от ${p.xLabel}`}>
      {p.xTicks.map((t) => (
        <g key={`x${t}`}>
          <line x1={X(t)} x2={X(t)} y1={PAD.t} y2={PAD.t + ih} className="fig-grid" />
          <text x={X(t)} y={H - 10} textAnchor="middle" className="fig-tick">{tick(t)}</text>
        </g>
      ))}
      {p.yTicks.map((t) => (
        <g key={`y${t}`}>
          <line x1={PAD.l} x2={PAD.l + iw} y1={Y(t)} y2={Y(t)} className="fig-grid" />
          <text x={PAD.l - 6} y={Y(t) + 4} textAnchor="end" className="fig-tick">{tick(t)}</text>
        </g>
      ))}
      <line x1={PAD.l} x2={PAD.l} y1={PAD.t + ih} y2={PAD.t - 12} className="fig-axis" markerEnd="url(#fig-arrow)" />
      <line x1={PAD.l} x2={W - 4} y1={zeroY} y2={zeroY} className="fig-axis" markerEnd="url(#fig-arrow)" />
      <text x={PAD.l + 6} y={12} className="fig-label">{p.yLabel}</text>
      <text x={W - 6} y={zeroY - 6} textAnchor="end" className="fig-label">{p.xLabel}</text>
      {p.intervals?.map((iv) => (
        <text key={iv.label} x={(X(iv.from) + X(iv.to)) / 2} y={zeroY + 14} textAnchor="middle" className="fig-interval">{iv.label}</text>
      ))}
      <path d={path} className="fig-curve" />
    </svg>
  );
}

function WireSymbol({ x, y, dir, label }: { x: number; y: number; dir: WireDir; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={13} className="fig-wire" />
      {dir === 'in' ? (
        <path d={`M${x - 7},${y - 7} L${x + 7},${y + 7} M${x + 7},${y - 7} L${x - 7},${y + 7}`} className="fig-stroke" />
      ) : (
        <circle cx={x} cy={y} r={4} className="fig-fill" />
      )}
      <text x={x} y={y - 22} textAnchor="middle" className="fig-label">{label}</text>
    </g>
  );
}

function Wires({ dir1, dir2 }: { dir1: WireDir; dir2: WireDir }) {
  return (
    <svg viewBox="0 0 360 120" className="fig-scheme" role="img" aria-label="сечения двух проводов">
      <line x1={10} x2={350} y1={62} y2={62} className="fig-stroke" />
      <line x1={180} x2={180} y1={14} y2={106} className="fig-dash" />
      <WireSymbol x={110} y={62} dir={dir1} label="I₁" />
      <WireSymbol x={250} y={62} dir={dir2} label="I₂" />
      {[['a', 50], ['b', 146], ['c', 214], ['d', 310]].map(([l, x]) => (
        <text key={l} x={x} y={88} textAnchor="middle" className="fig-interval">{l}</text>
      ))}
    </svg>
  );
}

function Rod({ field }: { field: WireDir }) {
  const marks: [number, number][] = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) marks.push([75 + i * 40, 52 + j * 24]);
  return (
    <svg viewBox="0 0 300 175" className="fig-scheme" role="img" aria-label={`проводник на нитях, поле ${field === 'in' ? 'от нас' : 'на нас'}`}>
      <path d="M28,16 h26 M32,16 l-6,-7 M40,16 l-6,-7 M48,16 l-6,-7 M246,16 h26 M252,16 l-6,-7 M260,16 l-6,-7 M268,16 l-6,-7" className="fig-stroke thin" />
      <line x1={40} x2={40} y1={16} y2={132} className="fig-stroke thin" />
      <line x1={260} x2={260} y1={16} y2={132} className="fig-stroke thin" />
      {marks.map(([x, y]) => (field === 'in'
        ? <path key={`${x}-${y}`} d={`M${x - 4},${y - 4} L${x + 4},${y + 4} M${x + 4},${y - 4} L${x - 4},${y + 4}`} className="fig-field" />
        : <circle key={`${x}-${y}`} cx={x} cy={y} r={2.6} className="fig-field-dot" />))}
      <text x={150} y={34} textAnchor="middle" className="fig-label strong">B {field === 'in' ? '(от нас)' : '(на нас)'}</text>
      <line x1={40} x2={260} y1={132} y2={132} className="fig-rod" />
      <text x={24} y={137} textAnchor="end" className="fig-label strong">L</text>
      <text x={276} y={137} className="fig-label strong">M</text>
      <text x={150} y={124} textAnchor="middle" className="fig-label">m</text>
      <text x={150} y={156} textAnchor="middle" className="fig-label">l</text>
    </svg>
  );
}

function WireCharge({ sign, sameDir }: { sign: '+' | '−'; sameDir: boolean }) {
  return (
    <svg viewBox="0 0 260 170" className="fig-scheme" role="img" aria-label="заряд летит параллельно проводу">
      <line x1={60} x2={60} y1={10} y2={160} className="fig-rod" />
      <line x1={36} x2={36} y1={120} y2={50} className="fig-stroke" markerEnd="url(#fig-arrow)" />
      <text x={24} y={90} textAnchor="middle" className="fig-label strong">I</text>
      <circle cx={170} cy={90} r={13} className="fig-wire" />
      <text x={170} y={95} textAnchor="middle" className="fig-label strong">{sign}</text>
      {sameDir
        ? <line x1={200} x2={200} y1={115} y2={55} className="fig-stroke" markerEnd="url(#fig-arrow)" />
        : <line x1={200} x2={200} y1={65} y2={125} className="fig-stroke" markerEnd="url(#fig-arrow)" />}
      <text x={214} y={94} className="fig-label strong">v</text>
    </svg>
  );
}

export function ProblemFigure({ figure }: { figure: Figure }) {
  return (
    <div className="problem-figure">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <defs>
          <marker id="fig-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="fig-fill" />
          </marker>
        </defs>
      </svg>
      {figure.type === 'graphs' && figure.panels.map((p, i) => <Graph key={i} p={p} />)}
      {figure.type === 'wires' && <Wires dir1={figure.dir1} dir2={figure.dir2} />}
      {figure.type === 'rod' && <Rod field={figure.field} />}
      {figure.type === 'wireCharge' && <WireCharge sign={figure.sign} sameDir={figure.sameDir} />}
    </div>
  );
}
