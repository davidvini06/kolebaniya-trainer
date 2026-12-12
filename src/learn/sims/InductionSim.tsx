import { useRef, useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { Arrow, COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { drawPlot, sample, Trace } from '../three/plot';
import { fmt, Readout, SimFrame, Slider, Toggle, useLatest, type SimLoop } from '../three/SimFrame';

type Mode = 'magnet' | 'self';

/** График тока из контрольной: 0 → 30 → 20 → 20 → 0 мА, по 5 с на участок. */
const KR_CURRENT = [0, 30, 20, 20, 0];
const CYCLE = 20;

export function krCurrent(t: number): number {
  const tt = ((t % CYCLE) + CYCLE) % CYCLE;
  const i = Math.min(3, Math.floor(tt / 5));
  const f = (tt - i * 5) / 5;
  return KR_CURRENT[i] + (KR_CURRENT[i + 1] - KR_CURRENT[i]) * f;
}

/** Наклон dI/dt (мА/с) на текущем участке. */
export function krSlope(t: number): number {
  const tt = ((t % CYCLE) + CYCLE) % CYCLE;
  const i = Math.min(3, Math.floor(tt / 5));
  return (KR_CURRENT[i + 1] - KR_CURRENT[i]) / 5;
}

/** Поток магнита на оси кольца (диполь): Φ ∝ 1/(1 + (z/c)²)^{3/2}. */
const flux = (z: number) => 1 / (1 + (z / 1.2) ** 2) ** 1.5;

export function InductionSim() {
  const [mode, setMode] = useState<Mode>('magnet');
  const [speed, setSpeed] = useState(1);
  const [L, setL] = useState(1);
  const params = useLatest({ mode, speed, L });
  const plotA = useRef<HTMLCanvasElement>(null);
  const plotB = useRef<HTMLCanvasElement>(null);
  const live = useRef({ eps: 0, I: 0, t: 0 });
  const [, force] = useState(0);

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    // --- кольцо и магнит ---
    const ringGroup = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.06, 12, 80), mat(COLORS.metal, { metalness: 0.7, roughness: 0.3 }));
    const dots = Array.from({ length: 14 }, () => new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(COLORS.yellow, { emissive: COLORS.yellow, emissiveIntensity: 0.8 })));
    ringGroup.add(ring, ...dots);
    const magnet = new THREE.Group();
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.9), mat(0x4f7cff));
    const n = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.9), mat(COLORS.red));
    s.position.z = -0.45;
    n.position.z = 0.45;
    const sL = makeLabel('S', '#ffffff', 0.4);
    const nL = makeLabel('N', '#ffffff', 0.4);
    sL.position.set(0, 0.55, -0.45);
    nL.position.set(0, 0.55, 0.45);
    magnet.add(s, n, sL, nL);
    const bArrow = new Arrow(COLORS.violet, 0.03);
    const bLabel = makeLabel('B магнита', '#8f7cff', 0.3);
    const iLabel = makeLabel('индукционный ток', '#f5b942', 0.3);
    iLabel.position.set(0, -1.7, 0);
    const magnetScene = new THREE.Group();
    magnetScene.add(ringGroup, magnet, bArrow, bLabel, iLabel);
    magnetScene.rotation.y = -0.5;

    // --- катушка (самоиндукция) ---
    // витки строим сразу нужной длины (scale.x растянул бы и сечение провода)
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12 * 32; i++) {
      const u = i / (12 * 32);
      const ang = u * 12 * 2 * Math.PI;
      pts.push(new THREE.Vector3(u * 5, 0.6 * Math.cos(ang), 0.6 * Math.sin(ang)));
    }
    const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12 * 32, 0.05, 8, false), mat(COLORS.metal, { metalness: 0.6, roughness: 0.3 }));
    coil.position.set(-2.5, 0, 0);
    const coilMat = coil.material as THREE.MeshStandardMaterial;
    const iArrow = new Arrow(COLORS.yellow, 0.05);
    const eArrow = new Arrow(COLORS.red, 0.05);
    const iTxt = makeLabel('I', '#f5b942', 0.4);
    const eTxt = makeLabel('ε самоиндукции', '#ff6b6b', 0.32);
    const selfScene = new THREE.Group();
    selfScene.add(coil, iArrow, eArrow, iTxt, eTxt);
    scene.add(magnetScene, selfScene);

    const traceF = new Trace(8);
    const traceE = new Trace(8);
    let t = 0;
    let angle = 0;
    let lastPhi = flux(2.6);
    let lastMode: Mode = params.current.mode;
    let tick = 0;

    return {
      frame(dt) {
        const p = params.current;
        if (p.mode !== lastMode) { lastMode = p.mode; t = 0; traceF.clear(); traceE.clear(); }
        t += dt;
        magnetScene.visible = p.mode === 'magnet';
        selfScene.visible = p.mode === 'self';

        if (p.mode === 'magnet') {
          const z = 2.6 + 1.9 * Math.cos(p.speed * t * 1.2);
          magnet.position.set(0, 0, z);
          const phi = flux(z);
          const eps = dt > 0 ? -(phi - lastPhi) / dt : 0;
          lastPhi = phi;
          angle += eps * dt * 6;
          dots.forEach((d, i) => {
            const a = angle + (i * 2 * Math.PI) / dots.length;
            d.position.set(1.2 * Math.cos(a), 1.2 * Math.sin(a), 0);
            d.visible = Math.abs(eps) > 0.02;
          });
          bArrow.position.set(0, 0, -0.8);
          bArrow.setVector(new THREE.Vector3(0, 0, 0.4 + 2.2 * phi));
          bLabel.position.set(0, 1.75, 0);
          traceF.push(t, phi);
          traceE.push(t, eps);
          live.current = { eps, I: 0, t };
          if (plotA.current) drawPlot(plotA.current, { xRange: traceF.range(t), yRange: [0, 1.1], series: [{ points: traceF.points, color: '#8f7cff' }], xLabel: 't', yLabel: 'Φ' });
          if (plotB.current) drawPlot(plotB.current, { xRange: traceE.range(t), yRange: [-3.5, 3.5], series: [{ points: traceE.points, color: '#ff6b6b' }], xLabel: 't', yLabel: 'ε = −dΦ/dt' });
        } else {
          const tt = t % CYCLE;
          const I = krCurrent(tt);
          const slope = krSlope(tt); // мА/с
          const eps = -p.L * slope; // мГн·мА/с = мкВ
          coilMat.emissive.setHex(COLORS.yellow);
          coilMat.emissiveIntensity = (I / 30) * 0.45;
          iArrow.position.set(-2.2, 1.1, 0);
          iArrow.setVector(new THREE.Vector3(0.4 + (I / 30) * 3.6, 0, 0));
          iTxt.position.set(-2.4, 1.45, 0);
          eArrow.visible = eTxt.visible = Math.abs(eps) > 1e-9;
          eArrow.position.set(eps > 0 ? -2.2 : 2.2, -1.1, 0);
          eArrow.setVector(new THREE.Vector3(Math.sign(eps) * (0.6 + Math.abs(eps) * 0.25), 0, 0));
          eTxt.position.set(0, -1.5, 0);
          live.current = { eps, I, t: tt };
          if (plotA.current) drawPlot(plotA.current, { xRange: [0, CYCLE], yRange: [0, 35], series: [{ points: sample(krCurrent, 0, CYCLE, 200), color: '#f5b942' }], markerX: tt, xLabel: 't, с', yLabel: 'I, мА', xTicks: [[5, '5'], [10, '10'], [15, '15'], [20, '20']] });
          if (plotB.current) drawPlot(plotB.current, { xRange: [0, CYCLE], yRange: [-6 * p.L - 1, 6 * p.L + 1], series: [{ points: sample((x) => -p.L * krSlope(Math.min(x, CYCLE - 1e-6)), 0, CYCLE, 400), color: '#ff6b6b' }], markerX: tt, xLabel: 't, с', yLabel: 'ε, мкВ', xTicks: [[5, '5'], [10, '10'], [15, '15'], [20, '20']] });
        }
        // readouts обновляем ~5 раз в секунду, а не каждый кадр
        tick += dt;
        if (tick > 0.2) { tick = 0; force((x) => x + 1); }
      },
    };
  };

  const { eps, I, t } = live.current;
  return (
    <SimFrame
      title={mode === 'magnet' ? 'Электромагнитная индукция: магнит и кольцо' : 'Самоиндукция: катушка и график I(t) из контрольной'}
      stage={{ cameraPosition: [3, 2.5, 8], target: [0, 0, 0.8] }}
      setup={setup}
      controls={<>
        <Toggle value={mode} onChange={(m) => setMode(m as Mode)} options={[
          { value: 'magnet', label: 'Магнит' },
          { value: 'self', label: 'Самоиндукция' },
        ]} />
        {mode === 'magnet'
          ? <Slider label="скорость магнита" value={speed} min={0.2} max={2} step={0.1} onChange={setSpeed} />
          : <Slider label="индуктивность L" value={L} min={1} max={5} step={1} onChange={setL} unit="мГн" />}
      </>}
      readouts={mode === 'magnet' ? <>
        <Readout label={<RichText text="$\mathcal E_i = -\dfrac{d\Phi}{dt}$" />} value={fmt(eps)} />
        <Readout label="поток" value={Math.abs(eps) < 0.02 ? 'почти не меняется — тока нет' : eps < 0 ? 'растёт → ток мешает росту' : 'падает → ток поддерживает'} />
      </> : <>
        <Readout label="время" value={`${fmt(t, 2)} с`} />
        <Readout label="ток" value={`${fmt(I, 3)} мА`} />
        <Readout label={<RichText text="$\mathcal E_s = -L\dfrac{\Delta I}{\Delta t}$" />} value={`${fmt(eps, 2)} мкВ`} />
      </>}
      below={<>
        <div className="sim-plots">
          <div className="plot-box"><canvas ref={plotA} className="plot" /></div>
          <div className="plot-box"><canvas ref={plotB} className="plot" /></div>
        </div>
        <p className="sim-note">
          {mode === 'magnet'
            ? 'Ток (жёлтые точки) бежит только пока поток меняется, и тем быстрее, чем круче график Φ(t). При подлёте и отлёте магнита ток течёт в разные стороны — правило Ленца.'
            : 'График тока — как в варианте контрольной. ЭДС самоиндукции на каждом участке постоянна и равна L·|ΔI|/Δt: при L = 1 мГн на 15–20 с это 1·20/5 = 4 мкВ, на 5–10 с — 2 мкВ, на «полочке» 10–15 с — ноль.'}
        </p>
      </>}
    />
  );
}
