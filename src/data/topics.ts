export type TopicId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface Topic {
  id: TopicId;
  title: string;
  short: string;
}

export const TOPICS: Topic[] = [
  { id: 1, title: 'Гармонические колебания: кинематика, фаза, энергия', short: 'Гармонические' },
  { id: 2, title: 'Маятники: пружинный, математический, физический', short: 'Маятники' },
  { id: 3, title: 'Затухающие и вынужденные колебания', short: 'Затухание' },
  { id: 4, title: 'Механические волны', short: 'Мех. волны' },
  { id: 5, title: 'Электромагнитные волны: n, ε, E/B/H, ток смещения, вектор Пойнтинга', short: 'ЭМ-волны' },
  { id: 6, title: 'Интерференция', short: 'Интерференция' },
  { id: 7, title: 'Дифракция', short: 'Дифракция' },
  { id: 8, title: 'Поляризация', short: 'Поляризация' },
  { id: 9, title: 'Магнитное поле: силы Ампера и Лоренца, поле прямого тока, движение частиц', short: 'Магн. поле' },
  { id: 10, title: 'Электромагнитная индукция и самоиндукция', short: 'ЭМИ' },
];

export const TOPIC_IDS: TopicId[] = TOPICS.map((t) => t.id);

export function topicById(id: TopicId): Topic {
  return TOPICS.find((t) => t.id === id)!;
}
