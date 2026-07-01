import { describe, expect, it } from "vitest";

import { calculateGridLayout, getTilesPerPage, mapLiveKitQuality } from "@/utils/media/grid-layout";

describe("calculateGridLayout", () => {
  it("returns 1x1 for single participant", () => {
    expect(calculateGridLayout(1)).toEqual({
      columns: 1,
      rows: 1,
      tileCount: 1,
      gap: 8,
      aspectRatio: 16 / 9,
    });
  });

  it("returns 2x1 for two participants", () => {
    const layout = calculateGridLayout(2);
    expect(layout.columns).toBe(2);
    expect(layout.rows).toBe(1);
  });

  it("scales grid for medium groups", () => {
    const layout = calculateGridLayout(9);
    expect(layout.columns).toBe(3);
    expect(layout.rows).toBe(3);
  });

  it("caps visible tiles at 49 for large meetings", () => {
    const layout = calculateGridLayout(120);
    expect(layout.tileCount).toBe(49);
    expect(layout.columns).toBe(7);
  });
});

describe("getTilesPerPage", () => {
  it("returns all tiles for small meetings", () => {
    expect(getTilesPerPage(4)).toBe(4);
  });

  it("paginates at 25 and 49", () => {
    expect(getTilesPerPage(20)).toBe(25);
    expect(getTilesPerPage(30)).toBe(25);
    expect(getTilesPerPage(100)).toBe(49);
  });
});

describe("mapLiveKitQuality", () => {
  it("maps numeric and string qualities", () => {
    expect(mapLiveKitQuality(4)).toBe("excellent");
    expect(mapLiveKitQuality("good")).toBe("good");
    expect(mapLiveKitQuality(0)).toBe("lost");
  });
});
