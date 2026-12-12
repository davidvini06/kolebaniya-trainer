import { useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { MU0 } from '../../lib/constants';
import { sectionOf, twoWiresField, zeroFieldPoint } from '../physics';
import { Arrow, COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { fmt, Readout, SimFrame, Slider, Toggle, useLatest, type SimLoop } from '../three/SimFrame';

const D = 4; // расстояние между проводами в единицах сцены
const X1 = -D / 2;
const SAMPLES = 33;
const RINGS = [0.55, 1.1, 1.7];

/** Два параллельных провода: суммарное поле на прямой между ними и точка, где B = 0. */
export function WiresSim() {
  const [I1, setI1] = useState(4);
  const [I2, setI2] = useState(1);
  const [opposite, setOpposite] = useState(true);
  const params = useLatest({ I1, I2, opposite });

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    const wireGeo = new THREE.CylinderGeometry(0.09, 0.09, 6, 16);
    const w1 = new THREE.Mesh(wireGeo, mat(COLORS.metal, { metalness: 0.7 }));
    const w2 = new THREE.Mesh(wireGeo, mat(COLORS.metal, { metalness: 0.7 }));
    w1.position.set(X1, 0.5, 0);
    w2.position.set(X1 + D, 0.5, 0);
    const c1 = new Arrow(COLORS.yellow, 0.05);
    const c2 = new Arrow(COLORS.yellow, 0.05);
    const l1 = makeLabel('I₁', '#f5b942', 0.45);
    const l2 = makeLabel('I₂', '#f5b942', 0.45);
    l1.position.set(X1 - 0.5, 3.4, 0);
    l2.position.set(X1 + D + 0.5, 3.4, 0);
    scene.add(w1, w2, c1, c2, l1, l2);

    // прямая, соединяющая провода, и подписи участков
    const axis = new THREE.Mesh(new THREE.BoxGeometry(14, 0.02, 0.02), mat(COLORS.dim, { emissive: 0x3a4766 }));
    scene.add(axis);
    const mid = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 3), mat(COLORS.dim, { emissive: 0x3a4766 }));
    mid.position.set(X1 + D / 2, 0, 0);
    scene.add(mid);
    ([['a', X1 - 2.5], ['b', X1 + D / 4], ['c', X1 + (3 * D) / 4], ['d', X1 + D + 2.5]] as const).forEach(([t, x]) => {
      const s = makeLabel(t, '#f5b942', 0.5);
      s.position.set(x, -0.5, 1.6);
      scene.add(s);
    });

    // стрелки суммарного поля на прямой (поле ⊥ прямой, т.е. вдоль Z)
    const arrows: Arrow[] = [];
    for (let i = 0; i < SAMPLES; i++) {
      const a = new Arrow(COLORS.violet, 0.022);
      a.position.set(-7 + (14 * i) / (SAMPLES - 1), 0, 0);
      scene.add(a);
      arrows.push(a);
    }
    // кольца и бегущие точки — направление циркуляции поля вокруг каждого провода
    const dotGeo = new THREE.SphereGeometry(0.05, 10, 8);
    const rings: { x0: number; r: number; dots: THREE.Mesh[]; which: 1 | 2 }[] = [];
    for (const [x0, which] of [[X1, 1], [X1 + D, 2]] as const) {
      for (const r of RINGS) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 6, 64), mat(COLORS.dim, { emissive: 0x2c3850 }));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(x0, 0, 0);
        scene.add(ring);
        const dots = Array.from({ length: 4 }, () => {
          const d = new THREE.Mesh(dotGeo, mat(COLORS.accent, { emissive: COLORS.accent, emissiveIntensity: 0.6 }));
          scene.add(d);
          return d;
        });
        rings.push({ x0, r, dots, which });
      }
    }
    const zero = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), mat(COLORS.green, { emissive: COLORS.green, emissiveIntensity: 0.7 }));
    const zeroLabel = makeLabel('B = 0', '#3ecf8e', 0.4);
    scene.add(zero, zeroLabel);

    let t = 0;
    return {
      frame(dt) {
        t += dt;
        const p = params.current;
        c1.position.set(X1 - 0.3, -1, 0);
        c1.setVector(new THREE.Vector3(0, 3, 0)); // ток 1 всегда вверх
        const dir2 = p.opposite ? -1 : 1;
        c2.position.set(X1 + D + 0.3, dir2 > 0 ? -1 : 2, 0);
        c2.setVector(new THREE.Vector3(0, 3 * dir2, 0));

        // поле в условных единицах I/r (μ₀/2π сокращаем)
        const k = (2 * Math.PI) / MU0;
        arrows.forEach((a) => {
          const x = a.position.x - X1;
          const b = twoWiresField(x, p.I1, p.I2, D, p.opposite) * k;
          if (!Number.isFinite(b) || Math.abs(x) < 0.25 || Math.abs(x - D) < 0.25) { a.visible = false; return; }
          const len = Math.sign(b) * Math.min(1.6, 0.35 * Math.abs(b));
          // справа от тока, текущего вверх (+Y), поле направлено вдоль −Z: ŷ × x̂ = −ẑ
          a.setVector(new THREE.Vector3(0, 0, len));
        });
        for (const ring of rings) {
          const I = ring.which === 1 ? p.I1 : p.I2;
          const s = ring.which === 1 ? 1 : dir2;
          // ток вверх (+Y): поле против часовой, если смотреть сверху
          const phase = s * t * (0.4 + 0.25 * I) / ring.r;
          ring.dots.forEach((d, i) => {
            const a = phase + (i * Math.PI) / 2;
            d.position.set(ring.x0 + ring.r * Math.cos(a), 0, -ring.r * Math.sin(a));
          });
        }
        const x0 = zeroFieldPoint(p.I1, p.I2, D, p.opposite);
        zero.visible = zeroLabel.visible = x0 !== null && Math.abs(x0 + X1) < 7.5;
        if (x0 !== null) {
          zero.position.set(X1 + x0, 0, 0);
          zeroLabel.position.set(X1 + x0, 0.55, 0);
        }
      },
    };
  };

  const x0 = zeroFieldPoint(I1, I2, 1, opposite);
  const smallerIs1 = I1 < I2;
  let where = 'нет (токи равны и противоположны)';
  let dist = '—';
  if (x0 !== null) {
    where = `участок ${sectionOf(x0, 1)}`;
    if (I1 !== I2) {
      const fromSmaller = smallerIs1 ? Math.abs(x0) : Math.abs(x0 - 1);
      dist = `${fmt(fromSmaller)}·d от ${smallerIs1 ? 'I₁' : 'I₂'}`;
    } else dist = 'посередине';
  }
  return (
    <SimFrame
      title="Два провода с током: где B = 0"
      stage={{ cameraPosition: [0, 7.5, 8.5], target: [0, 0, 0] }}
      setup={setup}
      controls={<>
        <Toggle value={opposite ? 'opp' : 'same'} onChange={(v) => setOpposite(v === 'opp')} options={[
          { value: 'same', label: 'Сонаправленные' },
          { value: 'opp', label: 'Противоположные' },
        ]} />
        <Slider label="ток I₁" value={I1} min={1} max={5} step={0.5} onChange={setI1} unit="А" />
        <Slider label="ток I₂" value={I2} min={1} max={5} step={0.5} onChange={setI2} unit="А" />
      </>}
      readouts={<>
        <Readout label="точка B = 0" value={where} />
        <Readout label="расстояние" value={dist} />
        <Readout label={<RichText text="условие $\dfrac{I_1}{r_1} = \dfrac{I_2}{r_2}$" />} value={`I₁/I₂ = ${fmt(I1 / I2)}`} />
      </>}
      below={<p className="sim-note">
        Фиолетовые стрелки — суммарное поле на прямой (провод 1 слева, ток в нём вверх). Бегущие точки показывают, куда «закручено» поле каждого провода. Включи противоположные токи и I₁ = 4I₂: между проводами стрелки смотрят в одну сторону (поля складываются), а зелёная точка B = 0 уезжает наружу — за меньший ток, на участок d.
      </p>}
    />
  );
}
