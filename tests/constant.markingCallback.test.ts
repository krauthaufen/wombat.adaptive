// A constant has the marking callbacks every adaptive object has; they never run, as it is never marked.
import { describe, expect, it } from "vitest";
import { AVal, AdaptiveToken, cval, transact } from "../src/index.js";

describe("marking callbacks on a constant", () => {
  it("subscribe without effect, so code that follows an aval takes a constant as it is", () => {
    const follow = (value: { getValue(t: AdaptiveToken): number; addMarkingCallback(cb: () => void): { dispose(): void } }): number[] => {
      const seen = [value.getValue(AdaptiveToken.top)];
      const subscription = value.addMarkingCallback(() => { seen.push(value.getValue(AdaptiveToken.top)); });
      expect(typeof subscription.dispose).toBe("function");
      return seen;
    };
    const constant = AVal.constant(7) as never;
    expect(follow(constant)).toEqual([7]);
    for (const name of ["addMarkingCallback", "addWeakMarkingCallback", "onNextMarking", "onWeakNextMarking"] as const) {
      let called = 0;
      const subscription = (constant as Record<string, (cb: () => void) => { dispose(): void }>)[name]!(() => { called++; });
      subscription.dispose();
      expect(called).toBe(0);
    }
    // and a cell still marks
    const cell = cval(1);
    const seen = follow(cell as never);
    transact(() => { cell.value = 2; });
    expect(seen).toEqual([1, 2]);
  });
});
