import { pipe } from './pipe';

describe('pipe', () => {
  // 1. Alapvető működés
  it('should compose functions from left to right', () => {
    const add2 = (x: number) => x + 2;
    const mul3 = (x: number) => x * 3;
    const sub1 = (x: number) => x - 1;

    const pipeline = pipe(add2, mul3, sub1);
    const result = pipeline(5);

    expect(result).toBe(20); // (5 + 2) * 3 - 1 = 7 * 3 - 1 = 21 - 1 = 20
  });

  // 2. Üres függvény lista
  it('should return the input when no functions are provided', () => {
    const pipeline = pipe<number>();
    expect(pipeline(42)).toBe(42);
    expect(pipeline(-1)).toBe(-1);
  });

  // 3. Egy függvény
  it('should apply a single function', () => {
    const double = (x: number) => x * 2;
    const pipeline = pipe(double);
    expect(pipeline(10)).toBe(20);
  });

  // 6. Nem módosító függvények (identity)
  it('should handle identity functions', () => {
    const id = <T>(x: T): T => x;
    const pipeline = pipe(id, id, id);
    expect(pipeline('hello')).toBe('hello');
  });

  // 8. Teljesítmény – ne legyen túl lassú (opcionális, de hasznos)
  it('should be reasonably fast for many functions', () => {
    const fns = Array.from({ length: 1000 }, () => (x: number) => x + 1);
    const pipeline = pipe(...fns);

    const start = performance.now();
    const result = pipeline(0);
    const end = performance.now();

    expect(result).toBe(1000);
    expect(end - start).toBeLessThan(10); // < 10ms
  });

  // 10. Konstans függvények
  it('should handle constant functions', () => {
    const alwaysFive = () => 5;
    const add = (x: number) => (y: number) => x + y;

    const pipeline = pipe(alwaysFive, add(10));
    expect(pipeline(null as any)).toBe(15);
  });
});
