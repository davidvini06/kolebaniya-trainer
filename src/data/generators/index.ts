import { MAGNETISM_TEMPLATES } from './magnetism';
import { OPTICS_TEMPLATES } from './optics';
import { OSCILLATION_TEMPLATES } from './oscillations';
import { TEST4_TEMPLATES } from './test4';
import { WAVE_TEMPLATES } from './waves';
import type { GeneratorTemplate } from './common';

export type { GeneratorTemplate } from './common';

export const GENERATOR_TEMPLATES: GeneratorTemplate[] = [
  ...OSCILLATION_TEMPLATES,
  ...WAVE_TEMPLATES,
  ...OPTICS_TEMPLATES,
  ...MAGNETISM_TEMPLATES,
  ...TEST4_TEMPLATES,
];
