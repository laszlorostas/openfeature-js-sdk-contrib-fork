import type { KeyTransformer } from './key-transformer';

export const noTransformer: KeyTransformer = (flagkey: string): string => flagkey;
