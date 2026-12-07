import { TOPICS, type TopicId } from '../data/topics';

export type TopicSelection = TopicId | 'all';

export function TopicFilter({ value, onChange, counts }: {
  value: TopicSelection;
  onChange: (v: TopicSelection) => void;
  counts?: Partial<Record<TopicId, number>>;
}) {
  return (
    <div className="chips" role="radiogroup" aria-label="Фильтр по темам">
      <button type="button" role="radio" aria-checked={value === 'all'} className={value === 'all' ? 'chip active' : 'chip'} onClick={() => onChange('all')}>
        Все темы
      </button>
      {TOPICS.map((t) => (
        <button
          type="button"
          role="radio"
          aria-checked={value === t.id}
          key={t.id}
          title={t.title}
          className={value === t.id ? 'chip active' : 'chip'}
          onClick={() => onChange(t.id)}
        >
          {t.id}. {t.short}
          {counts?.[t.id] !== undefined && <span className="chip-count">{counts[t.id]}</span>}
        </button>
      ))}
    </div>
  );
}
