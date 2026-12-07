import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { drawPlot } from '../three/plot';
import { fmt, Readout, SimFrame, Slider, useLatest, type SimLoop } from '../three/SimFrame';

const SIZE = 10; // поверхность SIZE × SIZE
const SEG = 150;
const SRC_X = -SIZE / 2 + 0.3; // источники у левого края
const SCREEN_X = SIZE / 2;

/** Интенсивность (усреднённая по времени) от двух точечных источников в точке (x, z). */
function intensityAt(x: number, z: number, d: number, k: number, dphi: number): number {
  const r1 = Math.hypot(x - SRC_X, z - d / 2) + 0.2;
  const r2 = Math.hypot(x - SRC_X, z + d / 2) + 0.2;
  const a1 = 1 / Math.sqrt(r1), a2 = 1 / Math.sqrt(r2);
  const delta = k * (r1 - r2) + dphi;
  return a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(delta);
}

export function InterferenceSim() {
  const [d, setD] = useState(2);
  const [lambda, setLambda] = useState(0.8);
  const [dphiPi, setDphiPi] = useState(0);
  const params = useLatest({ d, lambda, dphi: dphiPi * Math.PI });
  const plotRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = plotRef.current;
    if (!c) return;
    const k = (2 * Math.PI) / lambda;
    const pts: number[] = [];
    let max = 0;
    for (let i = 0; i <= 400; i++) {
      const z = -SIZE / 2 + (SIZE * i) / 400;
      const I = intensityAt(SCREEN_X, z, d, k, dphiPi * Math.PI);
      max = Math.max(max, I);
      pts.push(z, I);
    }
    drawPlot(c, { xRange: [-SIZE / 2, SIZE / 2], yRange: [0, max * 1.1], series: [{ points: pts, color: '#f5b942' }], xLabel: 'координата на экране', yLabel: 'I' });
  }, [d, lambda, dphiPi]);

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    geo.rotateX(-Math.PI / 2);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const water = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.1, side: THREE.DoubleSide }));
    scene.add(water);

    const srcGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.8, 12);
    const s1 = new THREE.Mesh(srcGeo, mat(COLORS.red, { emissive: COLORS.red, emissiveIntensity: 0.5 }));
    const s2 = new THREE.Mesh(srcGeo, mat(COLORS.red, { emissive: COLORS.red, emissiveIntensity: 0.5 }));
    scene.add(s1, s2);
    const lbl = makeLabel('S₁, S₂', '#ff6b6b', 0.35);
    scene.add(lbl);

    // экран: полоска с картиной интенсивности
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 256;
    screenCanvas.height = 4;
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, 1.4), new THREE.MeshBasicMaterial({ map: screenTex, side: THREE.DoubleSide }));
    screen.rotation.y = -Math.PI / 2;
    screen.position.set(SCREEN_X + 0.05, 0.7, 0);
    const scrLbl = makeLabel('экран', '#e6eaf2', 0.35);
    scrLbl.position.set(SCREEN_X, 1.7, 0);
    scene.add(screen, scrLbl);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(pos.array as Float32Array);
    let t = 0;
    let lastKey = '';
    const col = new THREE.Color();

    const paintScreen = (d: number, k: number, dphi: number) => {
      const ctx = screenCanvas.getContext('2d')!;
      const vals: number[] = [];
      let max = 0;
      for (let i = 0; i < 256; i++) {
        // после поворота экрана на −90° вокруг Y локальная ось u смотрит вдоль мировой +z
        const z = -SIZE / 2 + (SIZE * (i + 0.5)) / 256;
        const I = intensityAt(SCREEN_X, z, d, k, dphi);
        vals.push(I);
        max = Math.max(max, I);
      }
      vals.forEach((I, i) => {
        const v = Math.round(255 * Math.pow(I / max, 0.8));
        ctx.fillStyle = `rgb(${v}, ${Math.round(v * 0.85)}, ${Math.round(v * 0.35)})`;
        ctx.fillRect(i, 0, 1, 4);
      });
      screenTex.needsUpdate = true;
    };

    return {
      frame(dt) {
        t += dt;
        const p = params.current;
        const k = (2 * Math.PI) / p.lambda;
        const w = 2 * Math.PI * 0.8;
        s1.position.set(SRC_X, 0.2, p.d / 2);
        s2.position.set(SRC_X, 0.2, -p.d / 2);
        lbl.position.set(SRC_X, 0.9, 0);
        const key = `${p.d}|${p.lambda}|${p.dphi}`;
        if (key !== lastKey) { lastKey = key; paintScreen(p.d, k, p.dphi); }

        for (let i = 0; i < pos.count; i++) {
          const x = base[i * 3];
          const z = base[i * 3 + 2];
          const r1 = Math.hypot(x - SRC_X, z - p.d / 2) + 0.2;
          const r2 = Math.hypot(x - SRC_X, z + p.d / 2) + 0.2;
          const h = (Math.cos(w * t - k * r1) / Math.sqrt(r1) + Math.cos(w * t - k * r2 + p.dphi) / Math.sqrt(r2)) * 0.12;
          pos.setY(i, h);
          col.setHSL(0.58, 0.65, Math.max(0.12, Math.min(0.85, 0.4 + h * 2.2)));
          colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
        }
        pos.needsUpdate = true;
        (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
        geo.computeVertexNormals();
      },
    };
  };

  const fringe = (lambda * (SCREEN_X - SRC_X)) / d;
  return (
    <SimFrame
      title="Интерференция двух источников (волны на воде)"
      stage={{ cameraPosition: [-7.5, 7, 7.5], target: [0.5, 0, 0] }}
      setup={setup}
      height={400}
      controls={<>
        <Slider label="расстояние между источниками d" value={d} min={0.4} max={4} step={0.1} onChange={setD} />
        <Slider label="длина волны λ" value={lambda} min={0.3} max={2} step={0.05} onChange={setLambda} />
        <Slider label="сдвиг фаз источников" value={dphiPi} min={0} max={2} step={0.25} onChange={setDphiPi} format={(v) => (v === 0 ? '0' : `${fmt(v)}π`)} />
      </>}
      readouts={<>
        <Readout label={<RichText text="$\Delta x \approx \lambda L/d$" />} value={`≈ ${fmt(fringe / lambda)} λ`} />
        <Readout label="максимумы" value={<RichText text="$\Delta = m\lambda$" />} />
        <Readout label="минимумы" value={<RichText text="$\Delta = (m + \tfrac12)\lambda$" />} />
      </>}
      below={
        <div className="sim-plots one">
          <div className="plot-box">
            <canvas ref={plotRef} className="plot" />
            <div className="plot-legend"><i style={{ background: '#f5b942' }} />интенсивность на экране (среднее по времени)</div>
          </div>
        </div>
      }
    />
  );
}
