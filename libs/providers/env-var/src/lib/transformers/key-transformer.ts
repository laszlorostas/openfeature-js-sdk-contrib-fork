export type FlagKey = string;
export type EnvKey = string;

export type KeyTransformer = EnvKeyTransformer;
export type EnvKeyTransformer = (key: FlagKey) => EnvKey;

// todo need configuration options
export type caseTransformer = {
  transformer: () => KeyTransformer;
  delimeter: string;
  typeName: string;
};
