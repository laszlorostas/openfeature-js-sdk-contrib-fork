import type { caseTransformer, FlagKey, KeyTransformer } from './key-transformer';

export const dotCaseTransformer = (): KeyTransformer => (key: FlagKey) => {
  return dotCase(key);
};

export const dotCaseHandler: caseTransformer = {
  transformer: dotCaseTransformer,
  delimeter: '.',
  typeName: 'dotCase',
};

const dotCase = (input: string): string => {
  if (!input) return '';

  return input
    .replace(/[-_]+/g, '.')
    .replace(/([A-Z])/g, '.$1')
    .replace(/\.{2,}/g, '.')
    .replace(/^\./, '')
    .toLowerCase();
};
