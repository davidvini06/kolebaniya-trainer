import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { FORMULAS } from '../src/data/formulas';
import { GENERATOR_TEMPLATES } from '../src/data/generators';
import { BOOK_PROBLEMS } from '../src/data/problems';
import { SOLUTIONS } from '../src/data/solutions';
import { THEORY } from '../src/data/theory';
import { TOPIC_IDS } from '../src/data/topics';
import { Rng } from '../src/lib/random';

/** Все фрагменты $…$ и $$…$$ должны компилироваться KaTeX без ошибок. */
function expectValidTex(text: string, where: string) {
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  for (const m of text.matchAll(re)) {
    const src = m[1] ?? m[2];
    expect(() => katex.renderToString(src, { throwOnError: true, displayMode: Boolean(m[1]) }), `${where}: ${src}`).not.toThrow();
  }
  // непарный $ — признак сломанной разметки
  expect((text.replace(/\$\$/g, '').match(/\$/g) ?? []).length % 2, `${where}: непарный $`).toBe(0);
}

describe('контент', () => {
  it('около 50 карточек формул, id уникальны, все темы есть, KaTeX компилируется', () => {
    expect(FORMULAS.length).toBeGreaterThanOrEqual(50);
    expect(new Set(FORMULAS.map((f) => f.id)).size).toBe(FORMULAS.length);
    for (const t of TOPIC_IDS) expect(FORMULAS.some((f) => f.topic === t)).toBe(true);
    for (const f of FORMULAS) {
      expect(() => katex.renderToString(f.formula, { throwOnError: true, displayMode: true }), f.id).not.toThrow();
      expect(f.legend.length).toBeGreaterThan(10);
    }
  });

  it('теоретические вопросы 63–93, в каждом плане 3–6 пунктов', () => {
    expect(THEORY.map((q) => q.number)).toEqual(Array.from({ length: 31 }, (_, i) => 63 + i));
    for (const q of THEORY) {
      expect(q.plan.length, `вопрос ${q.number}`).toBeGreaterThanOrEqual(3);
      expect(q.plan.length, `вопрос ${q.number}`).toBeLessThanOrEqual(6);
      q.plan.forEach((p, i) => expectValidTex(p, `теория ${q.number}.${i + 1}`));
    }
  });

  it('условия, подсказки и решения задач пособия — корректный KaTeX', () => {
    for (const p of BOOK_PROBLEMS) {
      expectValidTex(p.text, `условие ${p.number}`);
      const s = SOLUTIONS[p.number]();
      expectValidTex(s.hint, `подсказка ${p.number}`);
      s.steps.forEach((st, i) => expectValidTex(st, `решение ${p.number}, шаг ${i + 1}`));
      if (s.symbolic) expectValidTex(`$${s.symbolic.formula}$`, `ответ ${p.number}`);
    }
  });

  it('тексты генератора — корректный KaTeX', () => {
    for (const t of GENERATOR_TEMPLATES) {
      expectValidTex(t.title, `заголовок ${t.id}`);
      const rng = new Rng(7);
      for (let i = 0; i < 20; i++) {
        const p = t.make(rng);
        expectValidTex(p.text, `${t.id}: условие`);
        expectValidTex(p.hint, `${t.id}: подсказка`);
        p.steps.forEach((s, j) => expectValidTex(s, `${t.id}: шаг ${j + 1}`));
      }
    }
  });
});

describe('названия шаблонов генератора для <option>', () => {
  it('plainTex убирает TeX-разметку из всех названий', async () => {
    const { GENERATOR_TEMPLATES } = await import('../src/data/generators');
    const { plainTex } = await import('../src/lib/format');
    for (const t of GENERATOR_TEMPLATES) {
      const plain = plainTex(t.title);
      expect(plain, t.id).not.toMatch(/[\\$]/);
    }
    expect(plainTex('Ток смещения $j_{см} = \\varepsilon\\varepsilon_0\\omega E_0$')).toBe('Ток смещения j_см = εε₀ω E₀');
  });
});

describe('учебник', () => {
  it('8 глав — по одной на каждую тему, у каждой есть 3D-модель, вывод и шпаргалка; весь KaTeX компилируется', async () => {
    const { CHAPTERS } = await import('../src/learn/chapters');
    const { TOPIC_IDS } = await import('../src/data/topics');
    expect(CHAPTERS.map((c) => c.topic).sort()).toEqual([...TOPIC_IDS].sort());
    expect(new Set(CHAPTERS.map((c) => c.id)).size).toBe(CHAPTERS.length);
    for (const ch of CHAPTERS) {
      const kinds = ch.blocks.map((b) => b.type);
      for (const k of ['sim', 'derive', 'summary'] as const) expect(kinds, `${ch.id}: нет ${k}`).toContain(k);
      const texts: string[] = [ch.title, ch.tagline];
      for (const b of ch.blocks) {
        if (b.type === 'text' || b.type === 'tip' || b.type === 'h') texts.push(b.text);
        if (b.type === 'derive') texts.push(...b.steps);
        if (b.type === 'formula') {
          expect(() => katex.renderToString(b.tex, { throwOnError: true, displayMode: true }), b.tex).not.toThrow();
          if (b.caption) texts.push(b.caption);
        }
        if (b.type === 'summary') for (const it of b.items) expect(() => katex.renderToString(it.tex, { throwOnError: true }), it.tex).not.toThrow();
      }
      for (const t of texts) {
        for (const m of t.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)) {
          const src = m[1] ?? m[2];
          expect(() => katex.renderToString(src, { throwOnError: true, displayMode: Boolean(m[1]) }), `${ch.id}: ${src}`).not.toThrow();
        }
        // нечётное число $ — значит, где-то формула не закрыта
        expect((t.match(/\$/g) ?? []).length % 2, `${ch.id}: незакрытый $ в «${t.slice(0, 60)}…»`).toBe(0);
      }
    }
  });
});
