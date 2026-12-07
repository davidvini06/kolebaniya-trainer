import { useRef, useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { Arrow, COLORS, makeLabel, makeSpring, mat } from '../three/stage';
import { drawPlot, Trace } from '../three/plot';
import { fmt, Readout, SimFrame, Slider, useLatest, type SimLoop } from '../three/SimFrame';

const SCALE = 10; // 1 м = 10 единиц сцены, т.е. 1 единица = 10 см
const WALL_X = -4;
const EQ_X = 0;

/** Пружинный маятник + вращающийся вектор амплитуды. */
export function SpringSim() {
  const [m, setM] = useState(0.5);
  const [k, setK] = useState(8);
  const [A, setA] = useState(0.12);
  const [phiPi, setPhiPi] = useState(0);
  const params = useLatest({ m, k, A, phi: phiPi * Math.PI });
  const plotRef = useRef<HTMLCanvasElement>(null);
  const energyRef = useRef<HTMLCanvasElement>(null);

  const w = Math.sqrt(k / m);
  const T = (2 * Math.PI) / w;

  const setup = (stage: import('../three/stage').Stage): SimLoop => {
    const { scene } = stage;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 1.6), mat(COLORS.dim));
    wall.position.set(WALL_X - 0.15, -0.9, 0);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 1.2), mat(0x1c2536));
    rail.position.set(0.3, -1.04, 0);
    const spring = makeSpring(16, 0.22, 0.03);
    spring.position.set(WALL_X, -0.5, 0);
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), mat(COLORS.accent, { roughness: 0.35 }));
    block.position.y = -0.55;
    const eqLine = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 1.4), mat(COLORS.green, { emissive: COLORS.green }));
    eqLine.position.set(EQ_X, -0.99, 0);
    const eqLabel = makeLabel('x = 0', '#3ecf8e', 0.32);
    eqLabel.position.set(EQ_X, -1.35, 0.8);

    // Векторная диаграмма: круг радиуса A над маятником, стрелка вращается с ω, её проекция — x.
    const circleGroup = new THREE.Group();
    circleGroup.position.set(EQ_X, 2.2, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.015, 8, 96), mat(COLORS.dim, { emissive: 0x3a4766 }));
    const phasor = new Arrow(COLORS.violet, 0.035);
    const projDot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), mat(COLORS.yellow, { emissive: COLORS.yellow, emissiveIntensity: 0.5 }));
    const dropGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const drop = new THREE.Line(dropGeo, new THREE.LineDashedMaterial({ color: COLORS.yellow, dashSize: 0.12, gapSize: 0.08 }));
    const phasorLabel = makeLabel('A вращается с ω', '#8f7cff', 0.3);
    phasorLabel.position.set(0, 1.45, 0);
    circleGroup.add(ring, phasor, projDot, phasorLabel);
    scene.add(wall, rail, spring, block, eqLine, eqLabel, circleGroup, drop);

    const trace = { x: new Trace(6), v: new Trace(6), a: new Trace(6) };
    let t = 0;
    let theta = params.current.phi; // фаза ωt + φ₀
    let lastPhi = params.current.phi;

    return {
      frame(dt) {
        const p = params.current;
        const omega = Math.sqrt(p.k / p.m);
        if (p.phi !== lastPhi) {
          theta += p.phi - lastPhi;
          lastPhi = p.phi;
        }
        theta += omega * dt;
        t += dt;
        const x = p.A * Math.cos(theta);
        const v = -p.A * omega * Math.sin(theta);
        const a = -omega * omega * x;

        const bx = EQ_X + x * SCALE;
        block.position.x = bx;
        spring.scale.x = bx - 0.45 - WALL_X;

        const R = p.A * SCALE;
        ring.scale.set(R, R, 1);
        // стрелка: угол θ от оси X, против часовой (в плоскости XY)
        const tip = new THREE.Vector3(R * Math.cos(theta), R * Math.sin(theta), 0);
        phasor.setVector(tip);
        projDot.position.set(tip.x, 0, 0);
        const pos = dropGeo.attributes.position as THREE.BufferAttribute;
        pos.setXYZ(0, EQ_X + tip.x, 2.2 + tip.y, 0);
        pos.setXYZ(1, bx, -0.1, 0);
        pos.needsUpdate = true;
        drop.computeLineDistances();
        phasorLabel.position.y = R + 0.4;

        trace.x.push(t, x / p.A);
        trace.v.push(t, v / (p.A * omega));
        trace.a.push(t, a / (p.A * omega * omega));
        if (plotRef.current) {
          drawPlot(plotRef.current, {
            xRange: trace.x.range(t),
            yRange: [-1.2, 1.2],
            series: [
              { points: trace.a.points, color: '#ff6b6b', width: 1.5 },
              { points: trace.v.points, color: '#8f7cff', width: 1.5 },
              { points: trace.x.points, color: '#6ea8fe', width: 2.5 },
            ],
            xLabel: 't, с',
          });
        }
        if (energyRef.current) drawEnergy(energyRef.current, (p.m * v * v) / 2, (p.k * x * x) / 2, (p.k * p.A * p.A) / 2);
      },
    };
  };

  return (
    <SimFrame
      title="Пружинный маятник и вращающийся вектор"
      stage={{ cameraPosition: [1.5, 2.2, 10.5], target: [0, 0.6, 0] }}
      setup={setup}
      controls={<>
        <Slider label="масса m" value={m} min={0.1} max={2} step={0.05} onChange={setM} unit="кг" />
        <Slider label="жёсткость k" value={k} min={2} max={50} step={1} onChange={setK} unit="Н/м" />
        <Slider label="амплитуда A" value={A} min={0.03} max={0.16} step={0.01} onChange={setA} unit="м" />
        <Slider label="начальная фаза φ₀" value={phiPi} min={0} max={2} step={1 / 12} onChange={setPhiPi} format={(v) => piFrac(v)} />
      </>}
      readouts={<>
        <Readout label={<RichText text="$\omega_0 = \sqrt{k/m}$" />} value={`${fmt(w)} рад/с`} />
        <Readout label={<RichText text="$T = 2\pi/\omega_0$" />} value={`${fmt(T)} с`} />
        <Readout label={<RichText text="$v_{max} = A\omega_0$" />} value={`${fmt(A * w)} м/с`} />
        <Readout label={<RichText text="$E = kA^2/2$" />} value={`${fmt((k * A * A) / 2 * 1000)} мДж`} />
      </>}
      below={
        <div className="sim-plots">
          <div className="plot-box">
            <canvas ref={plotRef} className="plot" />
            <div className="plot-legend"><i style={{ background: '#6ea8fe' }} />x/A <i style={{ background: '#8f7cff' }} />v/v<sub>max</sub> <i style={{ background: '#ff6b6b' }} />a/a<sub>max</sub></div>
          </div>
          <div className="plot-box">
            <canvas ref={energyRef} className="plot" />
            <div className="plot-legend"><i style={{ background: '#3ecf8e' }} />кинетическая <i style={{ background: '#f5b942' }} />потенциальная</div>
          </div>
        </div>
      }
    />
  );
}

function drawEnergy(canvas: HTMLCanvasElement, ek: number, ep: number, e: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const barH = 22, gap = 14, left = 90, width = w - left - 12;
  const rows: [string, number, string][] = [['E кин', ek, '#3ecf8e'], ['E пот', ep, '#f5b942'], ['E полная', e, '#6ea8fe']];
  ctx.font = '12px system-ui, sans-serif';
  rows.forEach(([label, val, color], i) => {
    const y = 14 + i * (barH + gap);
    ctx.fillStyle = '#8c97ad';
    ctx.fillText(label, 8, y + 15);
    ctx.fillStyle = '#151c2c';
    ctx.fillRect(left, y, width, barH);
    ctx.fillStyle = color;
    ctx.fillRect(left, y, (width * val) / e, barH);
  });
}

export function piFrac(v: number): string {
  if (Math.abs(v) < 1e-9) return '0';
  const n = Math.round(v * 12);
  const g = gcd(n, 12);
  const num = n / g, den = 12 / g;
  return `${num === 1 ? '' : num}π${den === 1 ? '' : '/' + den}`;
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}
