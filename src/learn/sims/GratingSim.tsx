import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { gratingIntensity, gratingMaxOrder, wavelengthToRgb } from '../physics';
import { COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { drawPlot, sample } from '../three/plot';
import { fmt, Readout, SimFrame, Slider, Toggle, useLatest, type SimLoop } from '../three/SimFrame';

const R = 5; // радиус полукруглого экрана
const TEX_W = 1024;
const SLIT_RATIO = 0.3; // ширина щели b = 0,3·d
const WHITE = Array.from({ length: 31 }, (_, i) => 400 + i * 10);

const rgbCss = (nm: number) => {
  const [r, g, b] = wavelengthToRgb(nm);
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
};

export function GratingSim() {
  const [N, setN] = useState(6);
  const [dUm, setDUm] = useState(3);
  const [nm, setNm] = useState(550);
  const [mode, setMode] = useState<'mono' | 'white'>('mono');
  const params = useLatest({ N, d: dUm * 1e-6, lambda: nm * 1e-9, nm, white: mode === 'white' });
  const plotRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = plotRef.current;
    if (!c) return;
    const d = dUm * 1e-6;
    const curve = (lam: number) => sample((deg) => gratingIntensity(N, d, SLIT_RATIO * d, lam, Math.sin((deg * Math.PI) / 180)), -90, 90, 900);
    const series = mode === 'mono'
      ? [{ points: curve(nm * 1e-9), color: rgbCss(nm), width: 2 }]
      : [450, 550, 650].map((l) => ({ points: curve(l * 1e-9), color: rgbCss(l), width: 1.6 }));
    drawPlot(c, { xRange: [-90, 90], yRange: [0, 1.08], series, xLabel: 'θ, °', yLabel: 'I/I₀', xTicks: [[-90, '−90'], [-45, '−45'], [0, '0'], [45, '45'], [90, '90']] });
  }, [N, dUm, nm, mode]);

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    // решётка
    const slitCanvas = document.createElement('canvas');
    slitCanvas.width = 256;
    slitCanvas.height = 8;
    const slitTex = new THREE.CanvasTexture(slitCanvas);
    const grating = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: slitTex, side: THREE.DoubleSide, transparent: true }));
    grating.rotation.y = Math.PI / 2;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.8, 1.8), mat(COLORS.dim));
    frame.position.x = -0.04;
    const gLabel = makeLabel('решётка', '#e6eaf2', 0.3);
    gLabel.position.set(0, 1.15, 0);
    scene.add(frame, grating, gLabel);

    // падающий луч
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
    beam.rotation.z = Math.PI / 2;
    beam.position.x = -2.6;
    scene.add(beam);

    // полукруглый экран: угол φ от оси +x ↔ θ цилиндра = π/2 − φ
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = TEX_W;
    screenCanvas.height = 4;
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, 1.6, 180, 1, true, 0, Math.PI),
      new THREE.MeshBasicMaterial({ map: screenTex, side: THREE.DoubleSide }),
    );
    const sLabel = makeLabel('экран', '#e6eaf2', 0.3);
    sLabel.position.set(R, 1.1, 0);
    scene.add(screen, sLabel);

    // лучи на главные максимумы
    const rays = new THREE.Group();
    scene.add(rays);

    let lastKey = '';
    const rebuild = () => {
      const p = params.current;
      // щели
      const sc = slitCanvas.getContext('2d')!;
      sc.clearRect(0, 0, 256, 8);
      sc.fillStyle = 'rgba(20,26,40,0.95)';
      sc.fillRect(0, 0, 256, 8);
      sc.fillStyle = '#e6eaf2';
      const period = 200 / Math.max(p.N, 1);
      for (let i = 0; i < p.N; i++) {
        const cx = 128 + (i - (p.N - 1) / 2) * period;
        sc.fillRect(cx - (period * SLIT_RATIO) / 2, 0, Math.max(1, period * SLIT_RATIO), 8);
      }
      slitTex.needsUpdate = true;

      // экран
      const ctx = screenCanvas.getContext('2d')!;
      const lambdas = p.white ? WHITE : [p.nm];
      const acc = new Float32Array(TEX_W * 3);
      let max = 0;
      for (let i = 0; i < TEX_W; i++) {
        const u = (i + 0.5) / TEX_W;
        const phi = Math.PI / 2 - u * Math.PI;
        const s = Math.sin(phi);
        for (const l of lambdas) {
          const I = gratingIntensity(p.N, p.d, SLIT_RATIO * p.d, l * 1e-9, s);
          const [r, g, b] = wavelengthToRgb(l);
          acc[i * 3] += r * I; acc[i * 3 + 1] += g * I; acc[i * 3 + 2] += b * I;
        }
        max = Math.max(max, acc[i * 3], acc[i * 3 + 1], acc[i * 3 + 2]);
      }
      for (let i = 0; i < TEX_W; i++) {
        const c = (k: number) => Math.round(255 * Math.pow(Math.min(1, acc[i * 3 + k] / max), 0.55));
        ctx.fillStyle = `rgb(${c(0)}, ${c(1)}, ${c(2)})`;
        ctx.fillRect(i, 0, 1, 4);
      }
      screenTex.needsUpdate = true;

      // луч падающего света
      const [r, g, b] = p.white ? [1, 1, 1] : wavelengthToRgb(p.nm);
      (beam.material as THREE.MeshBasicMaterial).color.setRGB(r, g, b);

      // лучи на максимумы
      rays.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose();
      });
      rays.clear();
      if (!p.white) {
        const mMax = gratingMaxOrder(p.d, p.lambda);
        for (let m = -mMax; m <= mMax; m++) {
          const phi = Math.asin((m * p.lambda) / p.d);
          const end = new THREE.Vector3(R * Math.cos(phi), 0, R * Math.sin(phi));
          const line = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), end]),
            new THREE.LineBasicMaterial({ color: new THREE.Color(r, g, b), transparent: true, opacity: 0.55 }),
          );
          rays.add(line);
          if (Math.abs(m) <= 4) {
            const lbl = makeLabel(`m=${m}`, '#e6eaf2', 0.26);
            lbl.position.copy(end.clone().multiplyScalar(0.92)).setY(-0.95);
            rays.add(lbl);
          }
        }
      }
    };

    return {
      frame() {
        const p = params.current;
        const key = `${p.N}|${p.d}|${p.nm}|${p.white}`;
        if (key !== lastKey) { lastKey = key; rebuild(); }
      },
    };
  };

  const d = dUm * 1e-6;
  const lambda = nm * 1e-9;
  const mMax = gratingMaxOrder(d, lambda);
  const theta1 = Math.asin(Math.min(1, lambda / d)) * (180 / Math.PI);
  return (
    <SimFrame
      title="Дифракционная решётка"
      stage={{ cameraPosition: [-4.5, 6.5, 6.5], target: [2, 0, 0] }}
      setup={setup}
      height={400}
      controls={<>
        <Toggle value={mode} onChange={(v) => setMode(v as 'mono' | 'white')} options={[{ value: 'mono', label: 'Один цвет' }, { value: 'white', label: 'Белый свет' }]} />
        <Slider label="число щелей N" value={N} min={1} max={20} step={1} onChange={setN} />
        <Slider label="период решётки d" value={dUm} min={0.8} max={8} step={0.1} onChange={setDUm} unit="мкм" />
        {mode === 'mono' && <Slider label="длина волны λ" value={nm} min={400} max={750} step={5} onChange={setNm} unit="нм" />}
      </>}
      readouts={mode === 'mono' ? <>
        <Readout label={<RichText text="$d\sin\theta = m\lambda$" />} value="условие главного max" />
        <Readout label={<RichText text="$m_{max} = \lfloor d/\lambda \rfloor$" />} value={String(mMax)} />
        <Readout label="всего максимумов" value={String(2 * mMax + 1)} />
        <Readout label={<RichText text="$\theta_1$" />} value={mMax >= 1 ? `${fmt(theta1)}°` : 'нет'} />
        <Readout label="штрихов на 1 мм" value={fmt(1e-3 / d)} />
      </> : <>
        <Readout label="0-й порядок" value="белый (все λ в одном месте)" />
        <Readout label="дальше" value="радуга: фиолетовый ближе к центру" />
      </>}
      below={
        <div className="sim-plots one">
          <div className="plot-box">
            <canvas ref={plotRef} className="plot" />
            <div className="plot-legend">интенсивность I(θ). Больше щелей — уже и ярче главные максимумы, между ними N − 2 слабых побочных</div>
          </div>
        </div>
      }
    />
  );
}
