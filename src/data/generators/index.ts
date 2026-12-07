import { OPTICS_TEMPLATES } from './optics';
import { OSCILLATION_TEMPLATES } from './oscillations';
import { WAVE_TEMPLATES } from './waves';
import type { GeneratorTemplate } from './common';

export type { GeneratorTemplate } from './common';

export const GENERATOR_TEMPLATES: GeneratorTemplate[] = [...OSCILLATION_TEMPLATES, ...WAVE_TEMPLATES, ...OPTICS_TEMPLATES];
