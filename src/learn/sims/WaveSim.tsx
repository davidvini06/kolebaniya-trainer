import { useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { standing, travelling } from '../physics';
import { COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { fmt, Readout, SimFrame, Slider, Toggle, useLatest, type SimLoop } from '../three/SimFrame';

type Mode = 'transverse' | 'longitudinal' | 'standing';

const COLS = 61;
const ROWS = 5;
const X0 = -6;
const X1 = 6;
const TRACKED = 18; // номер «отслеживаемой» частицы

export function WaveSim() {
  const [mode, setMode] = useState<Mode>('transverse');
  const [lambda, setLambda] = useState(4);
  const [nu, setNu] = useState(0.5);
  const [A, setA] = useState(0.6);
  const params = useLatest({ mode, lambda, nu, A });

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    const geo = new THREE.SphereGeometry(0.09, 12, 8);
    const base = mat(COLORS.accent, { roughness: 0.3 });
    const count = COLS * ROWS;
    const balls = new THREE.InstancedMesh(geo, base, count);
    const tracked = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), mat(COLORS.red, { emissive: COLORS.red, emissiveIntensity: 0.5 }));
    const restMark = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.015, 8, 32), mat(COLORS.red, { transparent: true, opacity: 0.5 }));
    restMark.rotation.y = Math.PI / 2;
    const color = new THREE.Color();
    scene.add(balls, tracked, restMark);

    // скобка «λ»
    const bracketGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -0.15, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(1, -0.15, 0),
    ]);
    const bracket = new THREE.Line(bracketGeo, new THREE.LineBasicMaterial({ color: COLORS.yellow }));
    const lambdaLabel = makeLabel('λ', '#f5b942', 0.45);
    scene.add(bracket, lambdaLabel);

    // узлы стоячей волны
    const nodeGeo = new THREE.TorusGeometry(0.16, 0.02, 8, 24);
    const nodes: THREE.Mesh[] = [];
    for (let i = 0; i < 18; i++) {
      const n = new THREE.Mesh(nodeGeo, mat(COLORS.green, { emissive: COLORS.green, emissiveIntensity: 0.6 }));
      n.rotation.y = Math.PI / 2;
      scene.add(n);
      nodes.push(n);
    }

    const dummy = new THREE.Object3D();
    let t = 0;

    return {
      frame(dt) {
        t += dt;
        const p = params.current;
        const k = (2 * Math.PI) / p.lambda;
        const w = 2 * Math.PI * p.nu;
        for (let r = 0; r < ROWS; r++) {
          const z = (r - (ROWS - 1) / 2) * 0.45;
          for (let c = 0; c < COLS; c++) {
            const x = X0 + ((X1 - X0) * c) / (COLS - 1);
            let px = x, py = 0;
            if (p.mode === 'transverse') py = travelling(p.A, w, k, x, t);
            else if (p.mode === 'longitudinal') px = x + travelling(p.A * 0.6, w, k, x, t);
            else py = standing(p.A / 2, w, k, x, t);
            dummy.position.set(px, py, z);
            dummy.updateMatrix();
            const i = r * COLS + c;
            balls.setMatrixAt(i, dummy.matrix);
            // цвет по смещению: видно гребни/сгущения
            const disp = p.mode === 'longitudinal' ? -Math.sin(w * t - k * x) : py / p.A;
            color.setHSL(0.6 - 0.08 * disp, 0.7, 0.55 + 0.12 * disp);
            balls.setColorAt(i, color);
            if (c === TRACKED && r === (ROWS - 1) / 2) {
              tracked.position.set(px, py, z);
              restMark.position.set(x, 0, z);
            }
          }
        }
        balls.instanceMatrix.needsUpdate = true;
        if (balls.instanceColor) balls.instanceColor.needsUpdate = true;

        const bx = -3;
        bracket.position.set(bx, p.mode === 'longitudinal' ? 0.9 : p.A + 0.5, 1.2);
        bracket.scale.x = p.lambda;
        lambdaLabel.position.set(bx + p.lambda / 2, bracket.position.y + 0.3, 1.2);
        bracket.visible = lambdaLabel.visible = p.lambda < X1 - bx;

        const half = p.lambda / 2;
        const jStart = Math.ceil((X0 - p.lambda / 4) / half);
        nodes.forEach((n, i) => {
          const x = p.lambda / 4 + (jStart + i) * half; // узлы: cos kx = 0
          n.visible = p.mode === 'standing' && x <= X1 + 0.01;
          n.position.set(x, 0, 0);
        });
      },
    };
  };

  const v = lambda * nu;
  return (
    <SimFrame
      title="Механическая волна"
      stage={{ cameraPosition: [2, 3.2, 10], target: [0, 0, 0] }}
      setup={setup}
      controls={<>
        <Toggle value={mode} onChange={(m) => setMode(m as Mode)} options={[
          { value: 'transverse', label: 'Поперечная' },
          { value: 'longitudinal', label: 'Продольная' },
          { value: 'standing', label: 'Стоячая' },
        ]} />
        <Slider label="длина волны λ" value={lambda} min={1.5} max={8} step={0.1} onChange={setLambda} unit="м" />
        <Slider label="частота ν" value={nu} min={0.1} max={1.5} step={0.05} onChange={setNu} unit="Гц" />
        <Slider label="амплитуда A" value={A} min={0.1} max={1} step={0.05} onChange={setA} unit="м" />
      </>}
      readouts={<>
        <Readout label={<RichText text="$v = \lambda\nu$" />} value={`${fmt(v)} м/с`} />
        <Readout label={<RichText text="$T = 1/\nu$" />} value={`${fmt(1 / nu)} с`} />
        <Readout label={<RichText text="$k = 2\pi/\lambda$" />} value={`${fmt((2 * Math.PI) / lambda)} м⁻¹`} />
        {mode === 'standing' && <Readout label="между узлами" value={`λ/2 = ${fmt(lambda / 2)} м`} />}
      </>}
      below={<p className="sim-note">
        {mode === 'standing'
          ? 'Зелёные кольца — узлы: там частицы вообще не двигаются. Посередине между ними — пучности, там размах максимальный. Тут складываются две встречные волны по A/2.'
          : 'Следи за красной частицей: она болтается возле кольца и никуда не уезжает. Бежит форма волны (и энергия), а не вещество.'}
      </p>}
    />
  );
}
