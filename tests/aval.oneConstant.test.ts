// `zip(a, b)` with exactly one constant input: the argument order is kept
// and the result follows the changing side, for `map` and `bind`.

import { describe, expect, test } from "vitest";
import { AVal, cval, transact } from "../src/index.js";

describe("zip with one constant input", () => {
  test("map, constant first", () => {
    const c = cval(10);
    const r = AVal.zip(AVal.constant("k"), c).map((a, b) => `${a}:${b}`);
    expect(r.isConstant).toBe(false);
    expect(AVal.force(r)).toBe("k:10");
    transact(() => { c.value = 11; });
    expect(AVal.force(r)).toBe("k:11");
  });

  test("map, constant second", () => {
    const c = cval(10);
    const r = AVal.zip(c, AVal.constant("k")).map((a, b) => `${a}:${b}`);
    expect(AVal.force(r)).toBe("10:k");
    transact(() => { c.value = 11; });
    expect(AVal.force(r)).toBe("11:k");
  });

  test("bind, either side", () => {
    const c = cval(1);
    const inner = cval(100);
    const r1 = AVal.zip(AVal.constant(5), c).bind((a, b) => inner.map((i) => a * 1000 + b + i));
    const r2 = AVal.zip(c, AVal.constant(5)).bind((a, b) => inner.map((i) => a * 1000 + b + i));
    expect(AVal.force(r1)).toBe(5101);
    expect(AVal.force(r2)).toBe(1105);
    transact(() => { c.value = 2; inner.value = 200; });
    expect(AVal.force(r1)).toBe(5202);
    expect(AVal.force(r2)).toBe(2205);
  });
});
