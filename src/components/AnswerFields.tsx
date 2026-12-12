import type { CheckResult } from '../lib/checkAnswer';
import { toDeg } from '../lib/constants';
import { txt } from '../lib/format';
import type { AnswerSpec } from '../lib/types';

/** Ответ в читаемом виде: «7,9 м/с²», «0,262 рад (≈ 15°)». */
export function formatAnswer(spec: AnswerSpec): string {
  if (spec.kind === 'choice') return spec.options?.[spec.value] ?? '—';
  const unit = spec.unit ? ` ${spec.unit}` : '';
  const base = `${txt(spec.value)}${unit}`;
  return spec.unit === 'рад' ? `${base} (≈ ${txt(toDeg(spec.value))}°)` : base;
}

function placeholderFor(spec: AnswerSpec): string {
  if (spec.kind === 'angle') return spec.unit === 'рад' ? 'π/12 или 15°' : 'например, 30,5';
  return 'например, 2,5e8';
}

export function AnswerFields({ answers, values, onChange, results, disabled, onSubmit, idPrefix }: {
  answers: AnswerSpec[];
  values: string[];
  onChange: (values: string[]) => void;
  results?: CheckResult[] | null;
  disabled?: boolean;
  onSubmit?: () => void;
  idPrefix: string;
}) {
  return (
    <div className="answer-fields">
      {answers.map((spec, i) => {
        const res = results?.[i];
        const cls = res?.status === 'correct' ? 'ok' : res?.status === 'wrong' || res?.status === 'invalid' ? 'bad' : '';
        const id = `${idPrefix}-${i}`;
        if (spec.kind === 'choice') {
          return (
            <div className="answer-row" key={i}>
              <span className="answer-label" id={id}>{spec.label ?? 'Выберите'}</span>
              <div className={`seg choice ${cls}`} role="radiogroup" aria-labelledby={id}>
                {(spec.options ?? []).map((opt, j) => (
                  <button
                    key={j}
                    type="button"
                    role="radio"
                    aria-checked={values[i] === String(j)}
                    disabled={disabled}
                    className={values[i] === String(j) ? 'seg-btn active' : 'seg-btn'}
                    onClick={() => {
                      const next = [...values];
                      next[i] = String(j);
                      onChange(next);
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          );
        }
        return (
          <div className="answer-row" key={i}>
            {(spec.label || answers.length > 1) && (
              <label htmlFor={id} className="answer-label">{spec.label ?? `Ответ ${i + 1}`}</label>
            )}
            <div className={`answer-input ${cls}`}>
              <input
                id={id}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                spellCheck={false}
                aria-label={spec.label ?? 'Ответ'}
                placeholder={placeholderFor(spec)}
                value={values[i] ?? ''}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...values];
                  next[i] = e.target.value;
                  onChange(next);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && onSubmit) onSubmit();
                }}
              />
              {spec.unit && <span className="unit">{spec.unit}</span>}
            </div>
            {res?.status === 'invalid' && <span className="field-msg bad">не понял число</span>}
          </div>
        );
      })}
    </div>
  );
}
