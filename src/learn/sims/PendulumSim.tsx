import { useRef, useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { mathPendulumPeriod, pendulumAccel, physPendulumPeriod, reducedLength, rodInertia } from '../physics';
import { COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { fmt, Readout, SimFrame, Slider, Toggle, useLatest, type SimLoop } from '../three/SimFrame';

const S = 1.6; // 1 м = 1,6 единицы сцены
const PIVOT_Y = 2.6;
const LEFT_X = -2.4;
const RIGHT_X = 2.4;

const PLANETS = { earth: 9.8, moon: 1.62, jupiter: 24.8 } as const;
type Planet = keyof typeof PLANETS;

/** Измеряет период по переходам угла через ноль снизу вверх. */
class PeriodMeter {
  private last = 0;
  private prevTheta = 0;
  value = NaN;
  update(theta: number, t: number) {
    if (this.prevTheta < 0 && theta >= 0) {
      if (this.last > 0) this.value = t - this.last;
      this.last = t;
    }
    this.prevTheta = theta;
  }
  reset() { this.last = 0; this.prevTheta = 0; this.value = NaN; }
}

export function PendulumSim() {
  const [l, setL] = useState(1);
  const [L, setLRod] = useState(1.2);
  const [dFrac, setDFrac] = useState(1); // d как доля от L/2
  const [theta0, setTheta0] = useState(15);
  const [planet, setPlanet] = useState<Planet>('earth');
  const g = PLANETS[planet];
  const d = (dFrac * L) / 2;
  const I = rodInertia(1, L, d);
  const lRed = reducedLength(I, 1, d);
  const params = useLatest({ l, L, d, g, theta0, lRed });
  const measuredRef = useRef<HTMLSpanElement>(null);
  const measuredPhysRef = useRef<HTMLSpanElement>(null);
  const resetRef = useRef<() => void>(() => {});

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.12, 0.5), mat(COLORS.dim));
    beam.position.set(0, PIVOT_Y + 0.08, 0);
    scene.add(beam);

    // математический: нить + шарик
    const mathGroup = new THREE.Group();
    mathGroup.position.set(LEFT_X, PIVOT_Y, 0);
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), mat(COLORS.metal));
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), mat(COLORS.accent, { roughness: 0.3 }));
    mathGroup.add(thread, bob);
    const mathLabel = makeLabel('математический', '#6ea8fe', 0.3);
    mathLabel.position.set(LEFT_X, PIVOT_Y + 0.55, 0);

    // физический: стержень, ось на расстоянии d от центра
    const physGroup = new THREE.Group();
    physGroup.position.set(RIGHT_X, PIVOT_Y, 0);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1, 0.14), mat(COLORS.yellow, { roughness: 0.4 }));
    const cm = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), mat(COLORS.red, { emissive: COLORS.red, emissiveIntensity: 0.6 }));
    physGroup.add(rod, cm);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 12), mat(COLORS.metal, { metalness: 0.8 }));
    axle.rotation.x = Math.PI / 2;
    axle.position.set(RIGHT_X, PIVOT_Y, 0);
    const physLabel = makeLabel('физический', '#f5b942', 0.3);
    physLabel.position.set(RIGHT_X, PIVOT_Y + 0.55, 0);

    // «призрак»: математический маятник длины l_пр на той же оси
    const ghost = new THREE.Group();
    ghost.position.set(RIGHT_X, PIVOT_Y, 0.35);
    const ghostThread = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), mat(COLORS.violet, { transparent: true, opacity: 0.6 }));
    const ghostBob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), mat(COLORS.violet, { transparent: true, opacity: 0.55, emissive: COLORS.violet, emissiveIntensity: 0.3 }));
    ghost.add(ghostThread, ghostBob);
    const ghostLabel = makeLabel('l пр', '#8f7cff', 0.26);
    ghost.add(ghostLabel);

    scene.add(mathGroup, physGroup, axle, ghost, mathLabel, physLabel);

    let t = 0;
    let a1 = 0, w1 = 0, a2 = 0, w2 = 0;
    const m1 = new PeriodMeter();
    const m2 = new PeriodMeter();
    const reset = () => {
      const th = (params.current.theta0 * Math.PI) / 180;
      a1 = th; w1 = 0; a2 = th; w2 = 0; t = 0;
      m1.reset(); m2.reset();
    };
    reset();
    resetRef.current = reset;
    let lastKey = '';

    return {
      frame(dt) {
        const p = params.current;
        const key = `${p.theta0}|${p.g}|${p.l}|${p.L}|${p.d}`;
        if (key !== lastKey) { lastKey = key; reset(); }
        // маленькие шаги — точное решение даже для больших углов
        const n = 8;
        const h = dt / n;
        for (let i = 0; i < n; i++) {
          w1 += pendulumAccel(a1, p.l, p.g) * h; a1 += w1 * h;
          w2 += pendulumAccel(a2, p.lRed, p.g) * h; a2 += w2 * h; // θ'' = −(mgd/I)·sinθ = −(g/l_пр)·sinθ
        }
        t += dt;
        m1.update(a1, t);
        m2.update(a2, t);

        const lS = p.l * S;
        thread.scale.y = lS;
        thread.position.y = -lS / 2;
        bob.position.y = -lS;
        mathGroup.rotation.z = a1;

        const LS = p.L * S;
        rod.scale.y = LS;
        rod.position.y = -p.d * S; // центр стержня ниже оси на d
        cm.position.set(0, -p.d * S, 0.08);
        physGroup.rotation.z = a2;

        const gl = p.lRed * S;
        ghostThread.scale.y = gl;
        ghostThread.position.y = -gl / 2;
        ghostBob.position.y = -gl;
        ghostLabel.position.set(0.35, -gl, 0);
        ghost.rotation.z = a2;

        if (measuredRef.current) measuredRef.current.textContent = Number.isNaN(m1.value) ? 'меряю…' : `${fmt(m1.value)} с`;
        if (measuredPhysRef.current) measuredPhysRef.current.textContent = Number.isNaN(m2.value) ? 'меряю…' : `${fmt(m2.value)} с`;
      },
    };
  };

  return (
    <SimFrame
      title="Математический и физический маятник"
      stage={{ cameraPosition: [0, 1.2, 10], target: [0, 0.8, 0] }}
      setup={setup}
      height={400}
      controls={<>
        <Toggle value={planet} onChange={(v) => setPlanet(v as Planet)} options={[{ value: 'earth', label: 'Земля' }, { value: 'moon', label: 'Луна' }, { value: 'jupiter', label: 'Юпитер' }]} />
        <Slider label="длина нити l" value={l} min={0.2} max={1.8} step={0.05} onChange={setL} unit="м" />
        <Slider label="длина стержня L" value={L} min={0.3} max={1.8} step={0.05} onChange={setLRod} unit="м" />
        <Slider label="ось: d (от центра)" value={dFrac} min={0.05} max={1} step={0.05} onChange={setDFrac} format={() => `${fmt(d)} м`} />
        <Slider label="угол отклонения θ₀" value={theta0} min={3} max={85} step={1} onChange={setTheta0} unit="°" />
        <button type="button" className="btn small-btn" onClick={() => resetRef.current()}>↺ Отпустить заново</button>
      </>}
      readouts={<>
        <Readout label={<RichText text="$T = 2\pi\sqrt{l/g}$" />} value={`${fmt(mathPendulumPeriod(l, g))} с`} />
        <Readout label="замер (мат.)" value={<span ref={measuredRef}>—</span>} />
        <Readout label={<RichText text="$T = 2\pi\sqrt{I/(mgd)}$" />} value={`${fmt(physPendulumPeriod(I, 1, d, g))} с`} />
        <Readout label="замер (физ.)" value={<span ref={measuredPhysRef}>—</span>} />
        <Readout label={<RichText text="$l_{пр} = I/(md)$" />} value={`${fmt(lRed)} м`} />
      </>}
      below={theta0 > 30 ? (
        <p className="sim-note">Угол {theta0}° — уже не «малый»: замер заметно больше формулы. Формула T = 2π√(l/g) честно работает только при θ₀ ≲ 15–20°.</p>
      ) : null}
    />
  );
}
