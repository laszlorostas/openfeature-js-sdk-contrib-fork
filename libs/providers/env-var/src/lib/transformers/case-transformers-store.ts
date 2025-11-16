import { constantCaseHandler } from './constant-case-transformer';
import { dotCaseHandler } from './dot-case-transformer';
import type { caseTransformer } from './key-transformer';

const caseTransformers: caseTransformer[] = [constantCaseHandler, dotCaseHandler];

export const caseTransformersStore = {
  all: () => [...caseTransformers],
  set: (transformers: caseTransformer[]) => {
    caseTransformers.length = 0;
    caseTransformers.push(...transformers);
  },
  add: (transformer: caseTransformer) => caseTransformers.push(transformer),
  remove: (typeName: string) => {
    const index = caseTransformers.findIndex((u) => u.typeName === typeName);
    if (index !== -1) caseTransformers.splice(index, 1);
  },
  find: (typeName: string): caseTransformer | undefined =>
    caseTransformers.find((transformer) => transformer.typeName === typeName),
};
