import { useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { emB0, emH0, emMeanPoynting, emSpeed } from '../physics';
import { Arrow, COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { fmt, Readout, SimFrame, Slider, useLatest, type SimLoop } from '../three/SimFrame';

const N = 64;
const X0 = -6;
const X1 = 6;
const LAMBDA_VAC = 6; // длина волны в вакууме, единиц сцены

export function EMWaveSim() {
  const [eps, setEps] = useState(1);
  const [E0, setE0] = useState(3);
  const [nuMHz, setNuMHz] = useState(300);
  const params = useLatest({ eps, E0 });

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    const axisGeo = new THREE.CylinderGeometry(0.015, 0.015, X1 - X0, 8);
    const axis = new THREE.Mesh(axisGeo, mat(COLORS.metal));
    axis.rotation.z = Math.PI / 2;
    scene.add(axis);

    const eArrows: Arrow[] = [];
    const bArrows: Arrow[] = [];
    for (let i = 0; i < N; i++) {
      const x = X0 + ((X1 - X0) * i) / (N - 1);
      const e = new Arrow(COLORS.red, 0.018);
      const b = new Arrow(COLORS.accent, 0.018);
      e.position.x = b.position.x = x;
      scene.add(e, b);
      eArrows.push(e);
      bArrows.push(b);
    }
    const eCurveGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 200 }, () => new THREE.Vector3()));
    const bCurveGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 200 }, () => new THREE.Vector3()));
    const eCurve = new THREE.Line(eCurveGeo, new THREE.LineBasicMaterial({ color: COLORS.red }));
    const bCurve = new THREE.Line(bCurveGeo, new THREE.LineBasicMaterial({ color: COLORS.accent }));
    scene.add(eCurve, bCurve);

    const S = new Arrow(COLORS.yellow, 0.06);
    S.position.set(X1 + 0.2, 0, 0);
    S.setVector(new THREE.Vector3(1.3, 0, 0));
    const sLabel = makeLabel('S (Пойнтинг)', '#f5b942', 0.32);
    sLabel.position.set(X1 + 1, 0.45, 0);
    const eLabel = makeLabel('E', '#ff6b6b', 0.5);
    const bLabel = makeLabel('B', '#6ea8fe', 0.5);
    const medium = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, 3.4, 3.4), mat(COLORS.violet, { transparent: true, opacity: 0.06, depthWrite: false }));
    scene.add(S, sLabel, eLabel, bLabel, medium);

    let phase = 0;
    return {
      frame(dt) {
        const p = params.current;
        phase += 2 * Math.PI * 0.35 * dt; // частота «для глаз» фиксирована; ε меняет скорость и λ
        const n = Math.sqrt(p.eps);
        const k = (2 * Math.PI) / (LAMBDA_VAC / n);
        const eAmp = 0.45 + p.E0 * 0.12;
        const bAmp = eAmp * Math.min(n, 2.2) * 0.8; // B₀ ∝ √ε·E₀ — визуально с ограничением
        const f = (x: number) => Math.cos(phase - k * (x - X0));
        for (let i = 0; i < N; i++) {
          const x = eArrows[i].position.x;
          const c = f(x);
          eArrows[i].setVector(new THREE.Vector3(0, eAmp * c, 0));
          bArrows[i].setVector(new THREE.Vector3(0, 0, bAmp * c));
        }
        const ep = eCurveGeo.attributes.position as THREE.BufferAttribute;
        const bp = bCurveGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < 200; i++) {
          const x = X0 + ((X1 - X0) * i) / 199;
          const c = f(x);
          ep.setXYZ(i, x, eAmp * c, 0);
          bp.setXYZ(i, x, 0, bAmp * c);
        }
        ep.needsUpdate = bp.needsUpdate = true;
        eLabel.position.set(X0 - 0.4, eAmp + 0.2, 0);
        bLabel.position.set(X0 - 0.4, 0.2, bAmp + 0.2);
        medium.visible = p.eps > 1.01;
        (medium.material as THREE.MeshStandardMaterial).opacity = 0.04 + 0.015 * p.eps;
      },
    };
  };

  const v = emSpeed(eps);
  const nu = nuMHz * 1e6;
  return (
    <SimFrame
      title="Плоская электромагнитная волна"
      stage={{ cameraPosition: [-5, 4, 9], target: [0.5, 0, 0] }}
      setup={setup}
      controls={<>
        <Slider label="диэлектрическая прониц. ε" value={eps} min={1} max={9} step={0.1} onChange={setEps} />
        <Slider label="амплитуда E₀" value={E0} min={0.5} max={10} step={0.5} onChange={setE0} unit="В/м" />
        <Slider label="частота ν" value={nuMHz} min={50} max={1000} step={10} onChange={setNuMHz} unit="МГц" />
      </>}
      readouts={<>
        <Readout label={<RichText text="$n = \sqrt{\varepsilon}$" />} value={fmt(Math.sqrt(eps))} />
        <Readout label={<RichText text="$v = c/\sqrt{\varepsilon}$" />} value={`${fmt(v / 1e8)}·10⁸ м/с`} />
        <Readout label={<RichText text="$\lambda = v/\nu$" />} value={`${fmt(v / nu)} м`} />
        <Readout label={<RichText text="$B_0 = E_0\sqrt{\varepsilon}/c$" />} value={`${fmt(emB0(E0, eps) * 1e9)} нТл`} />
        <Readout label={<RichText text="$H_0$" />} value={`${fmt(emH0(E0, eps) * 1e3)} мА/м`} />
        <Readout label={<RichText text="$\langle S\rangle = E_0H_0/2$" />} value={`${fmt(emMeanPoynting(E0, eps) * 1e3)} мВт/м²`} />
      </>}
      below={<p className="sim-note">E и B всегда в одной фазе и перпендикулярны друг другу и направлению движения — волна поперечная. Подними ε: волна тормозит, и на той же длине помещается больше «горбов».</p>}
    />
  );
}
