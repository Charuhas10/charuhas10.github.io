import { describe, expect, it } from "vitest";
import { bootLines, formatGmtOffset, formatStamp } from "./bootLines.js";

const fakeDate = (offsetMinutes) => ({
  getTimezoneOffset: () => offsetMinutes,
});

describe("formatGmtOffset", () => {
  it.each([
    [-330, "GMT+05:30"],
    [240, "GMT-04:00"],
    [0, "GMT+00:00"],
    [570, "GMT-09:30"],
    [-345, "GMT+05:45"],
  ])("offset %i → %s", (offset, expected) => {
    expect(formatGmtOffset(fakeDate(offset))).toBe(expected);
  });
});

describe("bootLines", () => {
  const now = new Date(2026, 10, 23, 9, 5);

  it("formats a local YYMMDDHHmm stamp", () => {
    expect(formatStamp(now)).toBe("2611230905");
  });

  it("is deterministic with injected now/random", () => {
    const a = bootLines({ now, random: () => 0.5 });
    const b = bootLines({ now, random: () => 0.5 });
    expect(a).toEqual(b);
    expect(a[1]).toContain("2026");
    expect(a.find((l) => l.startsWith("Build"))).toMatch(/^Build \d{4} · 2611230905 GMT[+-]\d{2}:\d{2}$/);
    expect(a.find((l) => l.startsWith("Memory check"))).toMatch(/^Memory check : \d{6}K OK$/);
  });

  it("keeps random numbers within their digit counts at the extremes", () => {
    const low = bootLines({ now, random: () => 0 });
    const high = bootLines({ now, random: () => 0.999999 });
    for (const lines of [low, high]) {
      expect(lines.find((l) => l.startsWith("Build"))).toMatch(/^Build \d{4} /);
      expect(lines.find((l) => l.startsWith("Memory check"))).toMatch(/: \d{6}K/);
    }
  });
});
