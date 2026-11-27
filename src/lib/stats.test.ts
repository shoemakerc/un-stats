import { describe, expect, it } from "vitest";
import {
  binOf,
  lastIndex,
  latestWellCoveredIndex,
  niceTicks,
  percentChange,
  quantileEdges,
  rankOf,
  roundNice,
} from "./stats";

describe("lastIndex", () => {
  it("finds the last value", () => {
    expect(lastIndex([1, 2, null, null])).toBe(1);
  });
  it("respects the cut-off", () => {
    expect(lastIndex([1, null, 3, 4], 1)).toBe(0);
  });
  it("returns -1 for an empty series", () => {
    expect(lastIndex([null, null])).toBe(-1);
  });
});

describe("latestWellCoveredIndex", () => {
  it("skips a newest year only a few countries report", () => {
    const all = [
      [1, 1, 1],
      [1, 1, null],
      [1, 1, null],
      [1, 1, null],
    ];
    expect(latestWellCoveredIndex(all)).toBe(1);
  });
  it("takes the newest year when it is full", () => {
    expect(latestWellCoveredIndex([[1, 1], [1, 1]])).toBe(1);
  });
  it("returns -1 when there is nothing", () => {
    expect(latestWellCoveredIndex([[null], [null]])).toBe(-1);
  });
});

describe("roundNice", () => {
  it("keeps two significant figures", () => {
    expect(roundNice(1234)).toBe(1200);
    expect(roundNice(0.0456)).toBeCloseTo(0.046);
    expect(roundNice(87.4)).toBe(87);
  });
});

describe("quantileEdges and binOf", () => {
  const values = Array.from({ length: 100 }, (_, i) => i + 1);
  const edges = quantileEdges(values, 5);
  it("makes ascending edges", () => {
    expect(edges).toEqual([21, 41, 61, 81]);
  });
  it("puts values in bins", () => {
    expect(binOf(1, edges)).toBe(0);
    expect(binOf(21, edges)).toBe(1);
    expect(binOf(100, edges)).toBe(4);
  });
  it("drops repeated edges when values pile up", () => {
    expect(quantileEdges([0, 0, 0, 0, 0, 0, 0, 0, 5, 10], 5)).toEqual([5]);
  });
});

describe("rankOf", () => {
  it("ranks largest first and shares ties", () => {
    expect(rankOf(10, [10, 5, 1])).toBe(1);
    expect(rankOf(5, [10, 5, 5, 1])).toBe(2);
  });
});

describe("niceTicks", () => {
  it("covers the maximum with round steps", () => {
    expect(niceTicks(87)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(9000)).toEqual([0, 2500, 5000, 7500, 10000]);
    expect(niceTicks(0.9)).toEqual([0, 0.25, 0.5, 0.75, 1]);
  });
  it("handles nothing to show", () => {
    expect(niceTicks(0)).toEqual([0]);
  });
});

describe("percentChange", () => {
  it("works out a change", () => {
    expect(percentChange(100, 75)).toBe(-25);
  });
  it("gives up without a base", () => {
    expect(percentChange(0, 5)).toBeNull();
    expect(percentChange(null, 5)).toBeNull();
  });
});
