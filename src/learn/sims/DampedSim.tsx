import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { dampedOmega, forcedAmplitude, oscillatorStep, resonanceOmega, type OscState } from '../physics';
import { Arrow, COLORS, makeSpring, mat, type Stage } from '../three/stage';
import { drawPlot, sample, Trace } from '../three/plot';
import { fmt, Readout, SimFrame, Slider, Toggle, useLatest, type SimLoop } from '../three/SimFrame';

const WALL_X = -4;
const VIS = 1.4; // единиц сцены на единицу смещения
const CLAMP = 2.7;

export function DampedSim() {
  const [w0, setW0] = useState(3);
  const [beta, setBeta] = useState(0.25);
  const [mode, setMode] = useState<'free' | 'forced'>('free');
  const [F, setF] = useState(0.3); // статическое смещение F₀/k
  const [W, setW] = useState(2);
  const f0 = F * w0 * w0; // F₀/m
  const forced = mode === 'forced';
  const params = useLatest({ w0, beta, f0: forced ? f0 : 0, W });
  const kickRef = useRef<() => void>(() => {});
  const traceRef = useRef<HTMLCanvasElement>(null);
  const resRef = useRef<HTMLCanvasElement>(null);

  const w = dampedOmega(w0, beta);
  const Td = (2 * Math.PI) / w;
  const decrement = beta * Td;
  const Wres = resonanceOmega(w0, beta);
  const Amax = Number.isNaN(Wres) ? F : forcedAmplitude(f0, w0, beta, Wres);

  // резонансная кривая — статическая, перерисовываем при смене параметров
  useEffect(() => {
    const c = resRef.current;
    if (!c) return;
    const Wmax = Math.max(8, w0 * 2.2);
    const yMax = Math.max(Amax, F) * 1.15;
    drawPlot(c, {
      xRange: [0, Wmax],
      yRange: [0, yMax],
      series: [{ points: sample((x) => forcedAmplitude(f0, w0, beta, x), 0, Wmax, 400), color: '#8f7cff' }],
      markerX: forced ? W : undefined,
      dots: [
        ...(Number.isNaN(Wres) ? [] : [{ x: Wres, y: Amax, color: '#ff6b6b' }]),
        ...(forced ? [{ x: W, y: forcedAmplitude(f0, w0, beta, W), color: '#f5b942' }] : []),
      ],
      xTicks: [[w0, 'ω₀']],
      xLabel: 'Ω, рад/с',
      yLabel: 'A',
    });
  }, [w0, beta, F, f0, W, forced, Wres, Amax]);

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 1.6), mat(COLORS.dim));
    wall.position.set(WALL_X - 0.15, -0.9, 0);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.3, 1.5), mat(0x3a7bd5, { transparent: true, opacity: 0.12, roughness: 0.1 }));
    tank.position.set(0.3, -1.3, 0);
    const spring = makeSpring(16, 0.22, 0.03);
    spring.position.set(WALL_X, -0.5, 0);
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), mat(COLORS.accent));
    block.position.y = -0.55;
    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 1.1), mat(COLORS.metal));
    paddle.position.y = -1.3;
    const force = new Arrow(COLORS.yellow, 0.05);
    force.position.y = 0.3;
    scene.add(wall, tank, spring, block, paddle, force);

    let s: OscState = { x: 1, v: 0, t: 0 };
    let kickT = 0;
    const trace = new Trace(12);
    const envelope: number[] = [];
    kickRef.current = () => {
      s = { x: 1, v: 0, t: s.t };
      kickT = s.t;
      trace.clear();
      envelope.length = 0;
    };

    return {
      frame(dt) {
        const p = params.current;
        const n = 10;
        for (let i = 0; i < n; i++) s = oscillatorStep(s, dt / n, p.w0, p.beta, p.f0, p.W);
        const xs = Math.max(-CLAMP, Math.min(CLAMP, s.x * VIS));
        block.position.x = xs;
        paddle.position.x = xs;
        spring.scale.x = xs - 0.45 - WALL_X;
        const fNow = p.f0 > 0 ? (p.f0 / (p.w0 * p.w0)) * Math.cos(p.W * s.t) : 0;
        force.position.x = xs;
        force.setVector(new THREE.Vector3(fNow * 3, 0, 0));

        trace.push(s.t, s.x);
        if (traceRef.current) {
          const [t0, t1] = trace.range(s.t);
          const env = p.f0 === 0 ? sample((t) => Math.exp(-p.beta * (t - kickT)), Math.max(t0, kickT), t1, 80) : [];
          const negEnv = env.map((v, i) => (i % 2 ? -v : v));
          const amp = p.f0 > 0 ? Math.max(1.1, forcedAmplitude(p.f0, p.w0, p.beta, p.W) * 1.3) : 1.15;
          drawPlot(traceRef.current, {
            xRange: [t0, t1],
            yRange: [-amp, amp],
            series: [
              { points: env, color: '#ff6b6b', width: 1.2, dashed: true },
              { points: negEnv, color: '#ff6b6b', width: 1.2, dashed: true },
              { points: trace.points, color: '#6ea8fe', width: 2 },
            ],
            xLabel: 't, с',
            yLabel: 'x',
          });
        }
      },
    };
  };

  return (
    <SimFrame
      title="Затухание и резонанс"
      stage={{ cameraPosition: [0.5, 2.4, 9.5], target: [0, -0.4, 0] }}
      setup={setup}
      controls={<>
        <Toggle value={mode} onChange={(v) => setMode(v as 'free' | 'forced')} options={[{ value: 'free', label: 'Свободные' }, { value: 'forced', label: 'С внешней силой' }]} />
        <Slider label="собственная частота ω₀" value={w0} min={1.5} max={5} step={0.1} onChange={setW0} unit="рад/с" />
        <Slider label="коэфф. затухания β" value={beta} min={0} max={2} step={0.02} onChange={setBeta} unit="с⁻¹" />
        {forced && <>
          <Slider label="частота силы Ω" value={W} min={0.2} max={8} step={0.05} onChange={setW} unit="рад/с" />
          <Slider label="сила F₀/k" value={F} min={0.05} max={0.6} step={0.05} onChange={setF} />
        </>}
        <button type="button" className="btn small-btn" onClick={() => kickRef.current()}>👋 Толкнуть (x = 1)</button>
      </>}
      readouts={<>
        <Readout label={<RichText text="$\omega = \sqrt{\omega_0^2 - \beta^2}$" />} value={Number.isNaN(w) ? 'колебаний нет' : `${fmt(w)} рад/с`} />
        <Readout label={<RichText text="$\tau = 1/\beta$" />} value={beta > 0 ? `${fmt(1 / beta)} с` : '∞'} />
        <Readout label={<RichText text="$\lambda = \beta T$" />} value={Number.isNaN(w) ? '—' : fmt(decrement)} />
        <Readout label={<RichText text="$N_e = 1/\lambda$" />} value={Number.isNaN(w) || beta === 0 ? '—' : fmt(1 / decrement)} />
        <Readout label={<RichText text="$\Omega_{рез} = \sqrt{\omega_0^2 - 2\beta^2}$" />} value={Number.isNaN(Wres) ? 'резонанса нет' : `${fmt(Wres)} рад/с`} />
      </>}
      below={
        <div className="sim-plots">
          <div className="plot-box">
            <canvas ref={traceRef} className="plot" />
            <div className="plot-legend"><i style={{ background: '#6ea8fe' }} />x(t) {mode === 'free' && <><i style={{ background: '#ff6b6b' }} />огибающая ±e<sup>−βt</sup></>}</div>
          </div>
          <div className="plot-box">
            <canvas ref={resRef} className="plot" />
            <div className="plot-legend"><i style={{ background: '#8f7cff' }} />A(Ω) <i style={{ background: '#ff6b6b' }} />резонанс {forced && <><i style={{ background: '#f5b942' }} />сейчас</>}</div>
          </div>
        </div>
      }
    />
  );
}
