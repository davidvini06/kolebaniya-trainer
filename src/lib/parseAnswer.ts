/**
 * Разбор числового ответа, введённого студентом.
 * Понимает: 2,5 · 2.5 · 2e8 · 2·10^8 · 2*10^8 · 2×10⁸ · 10^-3 · 1/6 · π/12 · pi/12 · 60° · 0,26 рад.
 * Без eval: небольшой рекурсивный парсер выражений (+ − * / ^ и скобки).
 */
export interface ParsedAnswer {
  value: number;
  /** Пользователь явно указал градусы (знак ° или «град»). */
  degrees: boolean;
  /** Пользователь явно указал радианы (π или «рад»). */
  radians: boolean;
}

const SUPERSCRIPTS: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-',
};

type Token = { kind: 'num'; value: number; isPi?: boolean } | { kind: 'op'; value: string };

export function parseAnswer(raw: string, expectedUnit = ''): ParsedAnswer | null {
  let s = raw.trim().toLowerCase();
  if (!s) return null;

  if (expectedUnit) {
    const unit = expectedUnit.toLowerCase();
    if (unit !== '°' && s.endsWith(unit)) s = s.slice(0, -unit.length);
  }

  let degrees = false;
  let radians = false;
  if (/°|град/.test(s)) {
    degrees = true;
    s = s.replace(/°|градусов|градуса|градус|град/g, '');
  }
  if (/рад/.test(s)) {
    radians = true;
    s = s.replace(/радиан[а-я]*|рад/g, '');
  }

  s = s
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '^(' + [...m].map((ch) => SUPERSCRIPTS[ch]).join('') + ')')
    .replace(/[−–—]/g, '-')
    .replace(/[·∙⋅×]/g, '*')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');
  if (/π|pi|пи/.test(s)) radians = true;
  s = s.replace(/π|pi|пи/g, 'p');

  const tokens = tokenize(s);
  if (!tokens) return null;
  const value = evaluate(tokens);
  if (value === null || !Number.isFinite(value)) return null;
  return { value, degrees, radians };
}

function tokenize(s: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(rest);
    if (num) {
      tokens.push({ kind: 'num', value: Number(num[0]) });
      i += num[0].length;
      continue;
    }
    const ch = s[i];
    if (ch === 'p') {
      tokens.push({ kind: 'num', value: Math.PI, isPi: true });
    } else if ('+-*/^()'.includes(ch)) {
      tokens.push({ kind: 'op', value: ch });
    } else {
      return null;
    }
    i += 1;
  }
  return tokens;
}

/** expr := term (('+'|'-') term)* ; term := unary (('*'|'/'|неявное) unary)* ;
 *  unary := '-' unary | power ; power := primary ('^' unary)? ; primary := число | '(' expr ')' */
function evaluate(tokens: Token[]): number | null {
  let pos = 0;
  const peek = () => tokens[pos];
  const isOp = (v: string) => peek()?.kind === 'op' && peek()!.value === v;

  function expr(): number | null {
    let left = term();
    while (left !== null && (isOp('+') || isOp('-'))) {
      const op = tokens[pos++].value;
      const right = term();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function term(): number | null {
    let left = unary();
    while (left !== null) {
      if (isOp('*') || isOp('/')) {
        const op = tokens[pos++].value;
        const right = unary();
        if (right === null) return null;
        left = op === '*' ? left * right : left / right;
      } else if (isOp('(') || (peek()?.kind === 'num' && (peek() as { isPi?: boolean }).isPi)) {
        const right = unary(); // неявное умножение: 2π, 3(4); но «2..3» — ошибка, а не 2·0,3
        if (right === null) return null;
        left *= right;
      } else {
        break;
      }
    }
    return left;
  }

  function unary(): number | null {
    if (isOp('-')) {
      pos++;
      const v = unary();
      return v === null ? null : -v;
    }
    if (isOp('+')) {
      pos++;
      return unary();
    }
    return power();
  }

  function power(): number | null {
    const base = primary();
    if (base === null) return null;
    if (isOp('^')) {
      pos++;
      const exponent = unary();
      return exponent === null ? null : base ** exponent;
    }
    return base;
  }

  function primary(): number | null {
    const t = peek();
    if (!t) return null;
    if (t.kind === 'num') {
      pos++;
      return t.value;
    }
    if (t.value === '(') {
      pos++;
      const v = expr();
      if (v === null || !isOp(')')) return null;
      pos++;
      return v;
    }
    return null;
  }

  const result = expr();
  return pos === tokens.length ? result : null;
}
