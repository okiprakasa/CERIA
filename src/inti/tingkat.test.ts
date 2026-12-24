import { expect, test } from 'vitest';
import { awal, catat } from './tingkat';

const main = (hasil: boolean[], maks = 4) => hasil.reduce((t, b) => catat(t, b, maks), awal()).nilai;

test('naik setelah 3 benar berturut-turut', () => {
  expect(main([true, true])).toBe(1);
  expect(main([true, true, true])).toBe(2);
  expect(main([true, true, false, true])).toBe(1);
});
test('turun setelah 2 bantuan, tidak di bawah 1', () => {
  expect(main([true, true, true, false, false])).toBe(1);
  expect(main([false, false, false, false])).toBe(1);
});
test('tidak melewati tingkat tertinggi', () => expect(main(Array(30).fill(true))).toBe(4));
