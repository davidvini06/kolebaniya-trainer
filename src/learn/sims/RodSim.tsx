import { useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { G } from '../../lib/constants';
import { hangingRodCurrent } from '../physics';
import { Arrow, COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { fmt, Readout, SimFrame, Slider, Toggle, useLatest, type SimLoop } from '../three/SimFrame';

const TOP = 3;
const HANG = 0; // высота проводника, когда нити натянуты
const HALF = 2.5; // половина длины проводника в сцене

/** Проводник на нитях в поле B: сила Ампера против силы тяжести, правило левой руки. */
export function RodSim() {
  const [field, setField] = useState<'in' | 'out'>('in');
  const [dir, setDir] = useState<'LM' | 'ML'>('LM');
  const [I, setI] = useState(2);
  const [mG, setMG] = useState(40);
  const [B, setB] = useState(0.2);
  const l = 0.4;
  const params = useLatest({ field, dir, I, m: mG / 1000, B });

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7, 0.15, 0.6), mat(COLORS.dim));
    beam.position.set(0, TOP + 0.08, 0);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, HALF * 2, 20), mat(COLORS.accent, { metalness: 0.5, roughness: 0.3 }));
    rod.rotation.z = Math.PI / 2;
    const threadMat = new THREE.LineBasicMaterial({ color: COLORS.metal });
    const threadGeo = [0, 1].map(() => new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]));
    const threads = threadGeo.map((g) => new THREE.Line(g, threadMat));
    const L = makeLabel('L', '#e6eaf2', 0.5);
    const M = makeLabel('M', '#e6eaf2', 0.5);
    scene.add(beam, rod, ...threads, L, M);

    // поле B — стрелки вдоль ±Z (к нам / от нас)
    const fieldArrows: Arrow[] = [];
    for (let i = -2; i <= 2; i++) for (let j = 0; j <= 1; j++) {
      const a = new Arrow(COLORS.violet, 0.018);
      scene.add(a);
      fieldArrows.push(a);
      a.userData = { x: i * 1.6, y: -0.8 + j * 2.2 };
    }
    const bLabel = makeLabel('B', '#8f7cff', 0.5);
    bLabel.position.set(-3.8, 1.6, 0);
    const current = new Arrow(COLORS.yellow, 0.04);
    const iLabel = makeLabel('I', '#f5b942', 0.45);
    const fA = new Arrow(COLORS.green, 0.05);
    const fLabel = makeLabel('F_A', '#3ecf8e', 0.4);
    const mg = new Arrow(COLORS.red, 0.05);
    const mgLabel = makeLabel('mg', '#ff6b6b', 0.4);
    const tens = [new Arrow(COLORS.yellow, 0.03), new Arrow(COLORS.yellow, 0.03)];
    scene.add(bLabel, current, iLabel, fA, fLabel, mg, mgLabel, ...tens);

    let y = HANG;
    let vy = 0;
    return {
      frame(dt) {
        const p = params.current;
        const fz = p.field === 'in' ? -1 : 1; // поле вдоль Z (камера смотрит с +Z)
        const ix = p.dir === 'LM' ? 1 : -1;
        // F = I·l × B: x̂ × (fz·ẑ) = −fz·ŷ
        const Fy = ix * -fz * p.I * p.B * l;
        const weight = p.m * G;
        const net = Fy - weight;
        // нити держат только вниз: если сила Ампера больше mg — проводник «всплывает» до упора
        const target = net > 0 ? HANG + Math.min(1.2, (net / weight) * 0.8) : HANG;
        vy += ((target - y) * 30 - vy * 8) * dt;
        y += vy * dt;
        rod.position.set(0, y, 0);
        threadGeo.forEach((g, k) => {
          const x = k === 0 ? -HALF : HALF;
          const pos = g.attributes.position as THREE.BufferAttribute;
          pos.setXYZ(0, x, TOP, 0);
          pos.setXYZ(1, x, y, 0);
          pos.needsUpdate = true;
        });
        L.position.set(-HALF - 0.45, y, 0);
        M.position.set(HALF + 0.45, y, 0);

        fieldArrows.forEach((a) => {
          const { x, y: yy } = a.userData as { x: number; y: number };
          a.position.set(x, yy, -0.9 * fz);
          a.setVector(new THREE.Vector3(0, 0, 1.8 * fz));
        });
        current.position.set(-1.5 * ix, y - 0.45, 0.2);
        current.setVector(new THREE.Vector3(3 * ix, 0, 0));
        current.visible = iLabel.visible = p.I > 0;
        iLabel.position.set(0, y - 0.75, 0.2);

        const scale = 1.4 / Math.max(weight, 1e-6);
        fA.position.set(0.6, y, 0.3);
        fA.setVector(new THREE.Vector3(0, Math.max(-2.5, Math.min(2.5, Fy * scale)), 0));
        fLabel.position.set(1.1, y + Math.max(-2.5, Math.min(2.5, Fy * scale)) * 0.6, 0.3);
        fA.visible = fLabel.visible = Math.abs(Fy) > 1e-6;
        mg.position.set(-0.6, y, 0.3);
        mg.setVector(new THREE.Vector3(0, -1.4, 0));
        mgLabel.position.set(-1.1, y - 0.9, 0.3);
        const T = Math.max(0, (weight - Fy) / 2);
        tens.forEach((a, k) => {
          a.position.set(k === 0 ? -HALF : HALF, y, 0.15);
          a.setVector(new THREE.Vector3(0, T * scale, 0));
        });
      },
    };
  };

  const weight = (mG / 1000) * G;
  const Fy = (dir === 'LM' ? 1 : -1) * (field === 'in' ? 1 : -1) * I * B * l;
  const T = Math.max(0, (weight - Fy) / 2);
  const need = hangingRodCurrent(mG / 1000, B, l);
  const goodDir = field === 'in' ? 'LM' : 'ML';
  return (
    <SimFrame
      title="Проводник на нитях в магнитном поле"
      stage={{ cameraPosition: [0, 1.6, 10], target: [0, 1, 0] }}
      setup={setup}
      controls={<>
        <Toggle value={field} onChange={(v) => setField(v as 'in' | 'out')} options={[
          { value: 'in', label: 'B от нас' },
          { value: 'out', label: 'B на нас' },
        ]} />
        <Toggle value={dir} onChange={(v) => setDir(v as 'LM' | 'ML')} options={[
          { value: 'LM', label: 'ток L → M' },
          { value: 'ML', label: 'ток M → L' },
        ]} />
        <Slider label="сила тока I" value={I} min={0} max={15} step={0.1} onChange={setI} unit="А" />
        <Slider label="масса m" value={mG} min={10} max={100} step={5} onChange={setMG} unit="г" />
        <Slider label="индукция B" value={B} min={0.05} max={1} step={0.05} onChange={setB} unit="Тл" />
      </>}
      readouts={<>
        <Readout label={<RichText text="$F_A = IBl$ ($l = 0{,}4$ м)" />} value={`${fmt(Math.abs(Fy))} Н ${Fy >= 0 ? '↑' : '↓'}`} />
        <Readout label={<RichText text="$mg$" />} value={`${fmt(weight)} Н`} />
        <Readout label="натяжение каждой нити" value={`${fmt(T)} Н`} />
        <Readout label={<RichText text="$T = 0$ при $I = \dfrac{mg}{Bl}$" />} value={`${fmt(need)} А, ток ${goodDir === 'LM' ? 'L → M' : 'M → L'}`} />
      </>}
      below={<p className="sim-note">
        Левая рука: линии B входят в ладонь, четыре пальца — по току, большой палец — сила Ампера. При «B от нас» и токе L → M сила смотрит вверх. Поставь ток ровно mg/(Bl) — натяжение нитей станет нулевым. Переверни ток — сила потянет вниз, и нити натянутся сильнее.
      </p>}
    />
  );
}
