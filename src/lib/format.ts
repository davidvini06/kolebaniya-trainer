const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

interface Parts {
  mantissa: string;
  exponent: number;
}

/** Округляет до sig значащих цифр и решает, нужна ли запись с порядком. */
function split(x: number, sig: number): Parts {
  if (x === 0 || !Number.isFinite(x)) return { mantissa: String(x), exponent: 0 };
  const abs = Math.abs(x);
  let exp = Math.floor(Math.log10(abs));
  const useExp = abs >= 1e5 || abs < 1e-3;
  if (!useExp) {
    const decimals = Math.max(0, sig - 1 - exp);
    return { mantissa: trimZeros(x.toFixed(Math.min(decimals, 10))), exponent: 0 };
  }
  let m = x / 10 ** exp;
  // 9,999·10³ → 1·10⁴ после округления
  if (Math.abs(Number(m.toFixed(sig - 1))) >= 10) {
    exp += 1;
    m = x / 10 ** exp;
  }
  return { mantissa: trimZeros(m.toFixed(sig - 1)), exponent: exp };
}

function trimZeros(s: string): string {
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
}

/** Число для формулы KaTeX: 5{,}77\cdot10^{14}. */
export function tex(x: number, sig = 3): string {
  const { mantissa, exponent } = split(x, sig);
  const m = mantissa.replace('.', '{,}');
  if (exponent === 0) return m;
  return m === '1' ? `10^{${exponent}}` : `${m}\\cdot10^{${exponent}}`;
}

/** Число для обычного текста: 5,77·10¹⁴. */
export function txt(x: number, sig = 3): string {
  const { mantissa, exponent } = split(x, sig);
  const m = mantissa.replace('.', ',');
  if (exponent === 0) return m;
  const sup = String(exponent).split('').map((ch) => SUPERSCRIPT[ch]).join('');
  return m === '1' ? `10${sup}` : `${m}·10${sup}`;
}

/** Время m:ss. */
export function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const TEX_SYMBOLS: Record<string, string> = {
  lambda: 'λ', nu: 'ν', omega: 'ω', Omega: 'Ω', varphi: 'φ', varepsilon: 'ε', epsilon: 'ε', theta: 'θ', alpha: 'α',
  beta: 'β', tau: 'τ', mu: 'μ', pi: 'π', Delta: 'Δ', langle: '⟨', rangle: '⟩', cdot: '·', operatorname: '', cos: 'cos', sin: 'sin',
};
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', e: 'ₑ', m: 'ₘ', k: 'ₖ', x: 'ₓ' };
const SUP: Record<string, string> = { '2': '²', '3': '³', '-': '⁻', '1': '¹' };

/** Упрощённый перевод TeX в обычный текст — для мест, где KaTeX не отрисовать (например, <option>). */
export function plainTex(text: string): string {
  return text.replace(/\$([^$]+)\$/g, (_, src: string) =>
    src
      .replace(/\\([A-Za-z]+)/g, (m, name: string) => TEX_SYMBOLS[name] ?? m.slice(1))
      .replace(/_\{([^}]*)\}|_(.)/g, (_m, group?: string, single?: string) => {
        const s = group ?? single ?? '';
        return [...s].every((ch) => SUB[ch]) ? [...s].map((ch) => SUB[ch]).join('') : `_${s}`;
      })
      .replace(/\^\{([^}]*)\}|\^(.)/g, (_m, group?: string, single?: string) => {
        const s = group ?? single ?? '';
        return [...s].every((ch) => SUP[ch]) ? [...s].map((ch) => SUP[ch]).join('') : `^${s}`;
      })
      .replace(/[{}]/g, ''),
  );
}
