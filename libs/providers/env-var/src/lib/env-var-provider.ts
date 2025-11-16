import type { JsonValue, Provider, ResolutionDetails } from '@openfeature/server-sdk';
import { FlagNotFoundError, GeneralError, ParseError, StandardResolutionReasons } from '@openfeature/server-sdk';
import type { EnvKeyTransformer, KeyTransformer } from './transformers/key-transformer';
import { noTransformer } from './transformers/no-transformer';
import { constantCaseTransform } from './transformers/key-transformer-builder';
import { pipe } from './utils/pipe';

export type Config = {
  /**
   * Transforms the flag key to upper case with an underscore between words. This
   * makes it easier to work with
   *
   * @deprecated Please use keyTranformers field
   * @example is-banner-enabled => IS_BANNER_ENABLED
   *
   * @default false
   */
  disableConstantCase?: boolean;

  keyTranformers?: KeyTransformer[];
};

export class EnvVarProvider implements Provider {
  metadata = {
    name: 'environment variable',
  };

  readonly runsOn = 'server';

  private readonly keyTranformer: EnvKeyTransformer = noTransformer;

  constructor(options: Partial<Config> = {}) {
    if (options.disableConstantCase && options.keyTranformers) {
      throw new GeneralError(
        "Configuration conflict: 'disableConstantCase' and 'keyTranformers' cannot be enabled at the same time.",
      );
    }

    let keyTransformer: KeyTransformer[] = [];

    if (options.disableConstantCase) {
      keyTransformer = constantCaseTransform(options.disableConstantCase ?? false);
    }

    if (options.keyTranformers) {
      keyTransformer = options.keyTranformers;
    }

    if (keyTransformer.length) {
      this.keyTranformer = (flagkey: string): string => pipe(...keyTransformer)(flagkey);
    }
  }

  async resolveBooleanEvaluation(flagKey: string): Promise<ResolutionDetails<boolean>> {
    return this.evaluateEnvironmentVariable(flagKey, (value) => {
      switch (value) {
        case 'true':
          return true;
        case 'false':
          return false;
        default:
          throw new ParseError(`Unable to cast '${value}' to a boolean`);
      }
    });
  }

  async resolveStringEvaluation(flagKey: string): Promise<ResolutionDetails<string>> {
    return this.evaluateEnvironmentVariable(flagKey, (value) => value);
  }

  async resolveNumberEvaluation(flagKey: string): Promise<ResolutionDetails<number>> {
    return this.evaluateEnvironmentVariable(flagKey, (value) => {
      const result = Number.parseFloat(value);
      // perform some basic validation
      if (Number.isNaN(result)) {
        throw new ParseError(`'${value}' is not a number`);
      }
      return result;
    });
  }

  async resolveObjectEvaluation<U extends JsonValue>(flagKey: string): Promise<ResolutionDetails<U>> {
    return this.evaluateEnvironmentVariable(flagKey, (value) => {
      try {
        return JSON.parse(value);
      } catch (e) {
        throw new ParseError(`Unable to parse '${value}' as JSON`);
      }
    });
  }

  private evaluateEnvironmentVariable<T extends JsonValue>(
    key: string,
    parse: (value: string) => T,
  ): ResolutionDetails<T> {
    const envVarKey = this.keyTranformer(key);
    const value = process.env[envVarKey];

    if (!value) {
      // an error thrown in a resolver method is caught by the SDK, and the default is returned
      throw new FlagNotFoundError(`Unable to find an environment variable with the key '${envVarKey}'`);
    }

    try {
      const parsedValue = parse(value);

      return {
        value: parsedValue,
        reason: StandardResolutionReasons.STATIC,
      };
    } catch (err) {
      if (err instanceof ParseError) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'unknown parsing error';
      throw new ParseError(errorMessage);
    }
  }
}
