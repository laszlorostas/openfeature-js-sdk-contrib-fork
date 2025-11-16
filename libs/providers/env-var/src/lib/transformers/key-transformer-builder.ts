import { affixTransformer } from './affix-transformer';
import { caseTransformersStore } from './case-transformers-store';
import { constantCaseHandler } from './constant-case-transformer';
import type { KeyTransformer } from './key-transformer';

export const constantCaseTransform = (disableConstantCase: boolean): KeyTransformer[] => {
  if (!disableConstantCase) {
    return [];
  }

  return [constantCaseHandler.transformer()];
};

/**
 * simpleTransform('constantCase', 'Flag', 'V1')
 * @param caseTypeName '
 * @param prefix '
 * @param suffix '
 * @returns '
 */
export const simpleTransform = (caseTypeName?: string, prefix?: string, suffix?: string): KeyTransformer[] => {
  const pipe: KeyTransformer[] = [];
  let caseTransformer;

  if (caseTypeName) {
    caseTransformer = caseTransformersStore.find(caseTypeName);
  }

  if (prefix || suffix) {
    pipe.push(
      affixTransformer({
        ...{ prefix, suffix },
        delimiter: caseTransformer?.delimeter ?? '',
      }),
    );
  }

  if (caseTransformer) {
    pipe.push(caseTransformer.transformer());
  }

  return pipe;
};
