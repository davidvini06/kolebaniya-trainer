import { useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { polaroidChain } from '../physics';
import { Arrow, COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { fmt, Readout, SimFrame, Slider, Toggle, useLatest, type SimLoop } from '../three/SimFrame';

const X0 = -6;
const X1 = 6;
const POL_X = [-3, 0.5, 4];
const ARROWS = 70;
const AMP = 0.9;

function polaroidTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(30, 38, 58, 0.55)';
  ctx.beginPath();
  ctx.arc(64, 64, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160, 180, 220, 0.5)';
  ctx.lineWidth = 2;
  for (let x = 10; x < 128; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, 4);
    ctx.lineTo(x, 124);
    ctx.stroke();
  }
  ctx.strokeStyle = '#f5b942';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(64, 4);
  ctx.lineTo(64, 124);
  ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function PolarizationSim() {
  const [count, setCount] = useState(2);
  const [a1, setA1] = useState(0);
  const [a2, setA2] = useState(45);
  const [a3, setA3] = useState(90);
  const [k, setK] = useState(0);
  const angles = [a1, a2, a3].slice(0, count);
  const chain = polaroidChain(angles, k);
  const params = useLatest({ angles, chain });

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, X1 - X0, 8), mat(COLORS.dim));
    axis.rotation.z = Math.PI / 2;
    scene.add(axis);

    const tex = polaroidTexture();
    const discs = POL_X.map((x, i) => {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.3, 48), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      disc.rotation.y = Math.PI / 2;
      const holder = new THREE.Group();
      holder.position.x = x;
      holder.add(disc);
      const lbl = makeLabel(`П${i + 1}`, '#f5b942', 0.34);
      lbl.position.set(x, 1.6, 0);
      scene.add(holder, lbl);
      return { holder, disc, lbl };
    });

    const arrows: Arrow[] = [];
    for (let i = 0; i < ARROWS; i++) {
      const a = new Arrow(COLORS.red, 0.016);
      a.position.x = X0 + ((X1 - X0) * i) / (ARROWS - 1);
      scene.add(a);
      arrows.push(a);
    }
    const srcLabel = makeLabel('естественный свет', '#e6eaf2', 0.3);
    srcLabel.position.set(X0 + 2.2, 1.4, 0);
    scene.add(srcLabel);

    let t = 0;
    return {
      frame(dt) {
        t += dt;
        const p = params.current;
        discs.forEach((d, i) => {
          const on = i < p.angles.length;
          d.holder.visible = d.lbl.visible = on;
          // ось пропускания: угол α от вертикали (оси y) в плоскости yz
          // после поворота диска на π/2 вокруг Y локальная ось y·cos + x·sin уходит в мировое (0, cos α, sin α) — как у стрелок E
          if (on) d.disc.rotation.z = (p.angles[i] * Math.PI) / 180;
        });
        const w = 2 * Math.PI * 0.6;
        const kk = (2 * Math.PI) / 2.2;
        for (const a of arrows) {
          const x = a.position.x;
          let seg = 0;
          while (seg < p.angles.length && x > POL_X[seg]) seg++;
          const osc = Math.cos(w * t - kk * x);
          if (seg === 0) {
            // естественный свет: направление E хаотично меняется (быстро крутим «случайный» угол)
            const ang = Math.sin(x * 12.9898 + Math.floor(t * 6) * 78.233) * 43758.5453;
            const dir = ang - Math.floor(ang);
            const th = dir * Math.PI * 2;
            a.setVector(new THREE.Vector3(0, Math.cos(th), Math.sin(th)).multiplyScalar(AMP * osc * Math.SQRT1_2 * 1.2));
          } else {
            const I = p.chain[seg - 1];
            const th = (p.angles[seg - 1] * Math.PI) / 180;
            const amp = AMP * Math.sqrt(I * 2); // после первого идеального поляроида амплитуда = AMP
            a.setVector(new THREE.Vector3(0, Math.cos(th), Math.sin(th)).multiplyScalar(amp * osc));
          }
        }
      },
    };
  };

  return (
    <SimFrame
      title="Поляроиды и закон Малюса"
      stage={{ cameraPosition: [-6.5, 3.5, 7.5], target: [0, 0, 0] }}
      setup={setup}
      controls={<>
        <Toggle value={String(count)} onChange={(v) => setCount(Number(v))} options={[{ value: '1', label: '1 поляроид' }, { value: '2', label: '2' }, { value: '3', label: '3' }]} />
        <Slider label="ось П1" value={a1} min={0} max={180} step={1} onChange={setA1} unit="°" />
        {count >= 2 && <Slider label="ось П2" value={a2} min={0} max={180} step={1} onChange={setA2} unit="°" />}
        {count >= 3 && <Slider label="ось П3" value={a3} min={0} max={180} step={1} onChange={setA3} unit="°" />}
        <Slider label="поглощение k" value={k} min={0} max={0.5} step={0.01} onChange={setK} format={(v) => `${Math.round(v * 100)} %`} />
      </>}
      readouts={<>
        {chain.map((I, i) => (
          <Readout key={i} label={`после П${i + 1}`} value={`I = ${fmt(I)} I₀`} />
        ))}
        {count >= 2 && <Readout label={<RichText text="$I_2 = I_1\cos^2\alpha$" />} value={`α = ${Math.abs(a2 - a1)}°`} />}
      </>}
      below={<p className="sim-note">
        Лайфхак: 2 поляроида с осями 0° и 90° — полная темнота. Теперь включи 3 штуки с осями 0°, 45°, 90° — свет снова есть (⅛ от I₀), хотя мы добавили ещё один фильтр. Звучит как баг, но это чистый Малюс.
      </p>}
    />
  );
}
