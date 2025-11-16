import type { EnvKey, FlagKey, KeyTransformer } from './key-transformer';

export type affixconfig = {
  prefix?: string;
  suffix?: string;
  delimiter?: string;
};

export const affixTransformer =
  (config?: affixconfig): KeyTransformer =>
  (key: FlagKey): EnvKey => {
    const delimiter = config?.delimiter ?? '';
    return `${config?.prefix ? config?.prefix + delimiter : ''}${key}${config?.suffix ? delimiter + config?.suffix : ''}`;
  };
