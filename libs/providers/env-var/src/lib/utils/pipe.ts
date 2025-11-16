export const pipe = <T>(...fns: Array<((x: T) => T) | undefined | null>) => {
  const validFns = fns.filter((fn): fn is (x: T) => T => typeof fn === 'function');

  return (x: T): T => validFns.reduce((acc, fn) => fn(acc), x);
};
