import { useState } from 'react';
import * as THREE from 'three';
import { RichText } from '../../components/RichText';
import { Arrow, COLORS, makeLabel, mat, type Stage } from '../three/stage';
import { fmt, Readout, SimFrame, Slider, Toggle, useLatest, type SimLoop } from '../three/SimFrame';

type Mode = 'circle' | 'helix' | 'crossed';

const TRAIL = 900;

/**
 * Заряд в однородном поле B (вдоль оси Y). Единицы условные: q/m = ±1,
 * поэтому R = v/B и T = 2π/B — видно, что период от скорости не зависит.
 */
export function LorentzSim() {
  const [mode, setMode] = useState<Mode>('circle');
  const [sign, setSign] = useState<'+' | '−'>('+');
  const [v, setV] = useState(1.5);
  const [B, setB] = useState(1);
  const [alpha, setAlpha] = useState(70);
  const [E, setE] = useState(1.5);
  const params = useLatest({ mode, sign, v, B, alpha, E });

  const setup = (stage: Stage): SimLoop => {
    const { scene } = stage;
    // линии поля B — вертикальные стрелки
    const fieldArrows: Arrow[] = [];
    for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) {
      const a = new Arrow(COLORS.violet, 0.012);
      a.position.set(i * 2.4, -2, j * 2.4);
      a.setVector(new THREE.Vector3(0, 4.6, 0));
      (a.children as THREE.Mesh[]).forEach((m) => { (m.material as THREE.MeshStandardMaterial).transparent = true; (m.material as THREE.MeshStandardMaterial).opacity = 0.35; });
      scene.add(a);
      fieldArrows.push(a);
    }
    const bLabel = makeLabel('B', '#8f7cff', 0.5);
    bLabel.position.set(-4.8, 2.9, -2.4);
    // линии поля E (для скрещенных полей) — вдоль −Z
    const eArrows: Arrow[] = [];
    for (let i = -2; i <= 2; i++) {
      const a = new Arrow(COLORS.yellow, 0.015);
      a.position.set(i * 2.4, -1.2, 2.2);
      a.setVector(new THREE.Vector3(0, 0, -4.4));
      scene.add(a);
      eArrows.push(a);
    }
    const eLabel = makeLabel('E', '#f5b942', 0.5);
    eLabel.position.set(5.6, -1.2, 0);

    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), mat(COLORS.red, { emissive: COLORS.red, emissiveIntensity: 0.4 }));
    const signLabel = makeLabel('+', '#ffffff', 0.4);
    const vArrow = new Arrow(COLORS.green, 0.03);
    const fArrow = new Arrow(COLORS.red, 0.03);
    const vLabel = makeLabel('v', '#3ecf8e', 0.4);
    const fLabel = makeLabel('F', '#ff6b6b', 0.4);
    const trailGeo = new THREE.BufferGeometry();
    const trailPos = new Float32Array(TRAIL * 3);
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: COLORS.accent }));
    scene.add(bLabel, eLabel, ball, signLabel, vArrow, fArrow, vLabel, fLabel, trail);

    const pos = new THREE.Vector3();
    const vel = new THREE.Vector3();
    let count = 0;
    let key = '';

    const reset = () => {
      const p = params.current;
      const q = p.sign === '+' ? 1 : -1;
      const R = p.v / p.B;
      if (p.mode === 'crossed') {
        pos.set(-6, 0, 0);
        vel.set(p.v, 0, 0);
      } else if (p.mode === 'helix') {
        const a = (p.alpha * Math.PI) / 180;
        const vp = p.v * Math.sin(a);
        pos.set(0, -1.9, -q * (vp / p.B));
        vel.set(vp, p.v * Math.cos(a), 0);
      } else {
        // центр окружности — в начале координат: старт против направления силы
        pos.set(0, 0, -q * R);
        vel.set(p.v, 0, 0);
      }
      count = 0;
    };

    const force = (out: THREE.Vector3) => {
      const p = params.current;
      const q = p.sign === '+' ? 1 : -1;
      // F = q(E + v × B), B = (0, B, 0), E = (0, 0, −E)
      out.set(-vel.z * p.B, 0, vel.x * p.B).multiplyScalar(q);
      if (p.mode === 'crossed') out.z += -q * p.E;
      return out;
    };

    const tmp = new THREE.Vector3();
    return {
      frame(dt) {
        const p = params.current;
        const k = `${p.mode}|${p.sign}|${p.v}|${p.B}|${p.alpha}|${p.E}`;
        if (k !== key) { key = k; reset(); }
        eArrows.forEach((a) => { a.visible = p.mode === 'crossed'; });
        eLabel.visible = p.mode === 'crossed';
        const n = 20;
        for (let s = 0; s < n; s++) {
          const h = dt / n;
          // полушаг скорости (схема «скорость Верле»): энергия в чистом B не уплывает
          force(tmp);
          vel.addScaledVector(tmp, h / 2);
          pos.addScaledVector(vel, h);
          force(tmp);
          vel.addScaledVector(tmp, h / 2);
        }
        if (pos.y > 3 || pos.x > 6.5 || Math.abs(pos.z) > 6) reset();
        if (count < TRAIL) count++;
        else trailPos.copyWithin(0, 3);
        trailPos.set([pos.x, pos.y, pos.z], (count - 1) * 3);
        trailGeo.setDrawRange(0, count);
        trailGeo.attributes.position.needsUpdate = true;

        ball.position.copy(pos);
        signLabel.position.copy(pos).add(new THREE.Vector3(0, 0.35, 0));
        updateSign(signLabel, p.sign);
        vArrow.position.copy(pos);
        vArrow.setVector(vel.clone().multiplyScalar(0.8));
        vLabel.position.copy(pos).addScaledVector(vel, 0.9);
        force(tmp);
        fArrow.position.copy(pos);
        fArrow.setVector(tmp.clone().multiplyScalar(0.6));
        fArrow.visible = tmp.length() > 0.05;
        fLabel.visible = fArrow.visible;
        fLabel.position.copy(pos).addScaledVector(tmp, 0.7);
      },
    };
  };

  const R = v / B;
  const T = (2 * Math.PI) / B;
  const a = (alpha * Math.PI) / 180;
  return (
    <SimFrame
      title="Заряд в магнитном поле: сила Лоренца"
      stage={{ cameraPosition: [7, 6, 9], target: [0, 0, 0] }}
      setup={setup}
      controls={<>
        <Toggle value={mode} onChange={(m) => setMode(m as Mode)} options={[
          { value: 'circle', label: 'Окружность' },
          { value: 'helix', label: 'Спираль' },
          { value: 'crossed', label: 'E ⊥ B' },
        ]} />
        <Toggle value={sign} onChange={(s) => setSign(s as '+' | '−')} options={[
          { value: '+', label: 'заряд +' },
          { value: '−', label: 'заряд −' },
        ]} />
        <Slider label="скорость v" value={v} min={0.5} max={2.5} step={0.1} onChange={setV} />
        <Slider label="индукция B" value={B} min={0.5} max={2} step={0.05} onChange={setB} />
        {mode === 'helix' && <Slider label="угол между v и B" value={alpha} min={10} max={90} step={5} onChange={setAlpha} unit="°" />}
        {mode === 'crossed' && <Slider label="напряжённость E" value={E} min={0} max={3} step={0.05} onChange={setE} />}
      </>}
      readouts={<>
        {mode !== 'crossed' && <Readout label={<RichText text="$R = \dfrac{mv_\perp}{qB}$" />} value={fmt(mode === 'helix' ? (v * Math.sin(a)) / B : R)} />}
        {mode !== 'crossed' && <Readout label={<RichText text="$T = \dfrac{2\pi m}{qB}$" />} value={fmt(T)} />}
        {mode === 'helix' && <Readout label={<RichText text="шаг $h = v\cos\alpha\cdot T$" />} value={fmt(v * Math.cos(a) * T)} />}
        {mode === 'crossed' && <Readout label={<RichText text="нужно $v = E/B$" />} value={fmt(E / B)} />}
        {mode === 'crossed' && <Readout label="сейчас" value={Math.abs(v - E / B) < 0.03 ? 'летит прямо ✓' : v > E / B ? 'qvB > qE — уводит' : 'qE > qvB — уводит'} />}
      </>}
      below={<p className="sim-note">
        {mode === 'crossed'
          ? 'Подбери E так, чтобы E/B совпало со скоростью — частица полетит прямо: электрическая сила (жёлтое поле) уравновесит силу Лоренца. Это фильтр скоростей из задач Теста №3.'
          : 'Красная стрелка — сила Лоренца, всегда ⊥ скорости: она меняет только направление, поэтому частица крутится. Поменяй знак заряда — закрутится в другую сторону. Двигай v: радиус меняется, а период — нет.'}
      </p>}
    />
  );
}

/** Перерисовывает подпись знака заряда, только когда знак сменился. */
function updateSign(label: THREE.Sprite, sign: string) {
  const ud = label.userData as { sign?: string };
  if (ud.sign === sign) return;
  ud.sign = sign;
  const tex = (label.material as THREE.SpriteMaterial).map as THREE.CanvasTexture;
  const canvas = tex.image as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '600 48px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(sign, 8, 34);
  tex.needsUpdate = true;
}
