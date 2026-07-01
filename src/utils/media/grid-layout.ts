import type { GridLayoutConfig } from "@/types/media.types";

const GAP = 8;
const ASPECT = 16 / 9;

function bestFactorPair(count: number): { cols: number; rows: number } {
  if (count <= 0) return { cols: 1, rows: 1 };
  if (count === 1) return { cols: 1, rows: 1 };
  if (count === 2) return { cols: 2, rows: 1 };
  if (count <= 4) return { cols: 2, rows: 2 };
  if (count <= 6) return { cols: 3, rows: 2 };
  if (count <= 9) return { cols: 3, rows: 3 };
  if (count <= 12) return { cols: 4, rows: 3 };
  if (count <= 16) return { cols: 4, rows: 4 };
  if (count <= 20) return { cols: 5, rows: 4 };
  if (count <= 25) return { cols: 5, rows: 5 };
  if (count <= 30) return { cols: 6, rows: 5 };
  if (count <= 36) return { cols: 6, rows: 6 };
  if (count <= 49) return { cols: 7, rows: 7 };
  const cols = Math.ceil(Math.sqrt(count));
  return { cols, rows: Math.ceil(count / cols) };
}

export function calculateGridLayout(
  participantCount: number,
  maxVisible = 49,
): GridLayoutConfig {
  const tileCount = Math.min(Math.max(participantCount, 1), maxVisible);
  const { cols, rows } = bestFactorPair(tileCount);
  return {
    columns: cols,
    rows,
    tileCount,
    gap: GAP,
    aspectRatio: ASPECT,
  };
}

export function getTilesPerPage(count: number): number {
  if (count <= 9) return count;
  if (count <= 25) return 25;
  if (count <= 49) return 25;
  return 49;
}

export function mapLiveKitQuality(
  quality?: string | number,
): "excellent" | "good" | "fair" | "poor" | "lost" | "unknown" {
  if (quality === undefined || quality === null) return "unknown";
  const q = typeof quality === "number" ? quality : String(quality).toLowerCase();
  if (q === "excellent" || q === 4) return "excellent";
  if (q === "good" || q === 3) return "good";
  if (q === "fair" || q === 2) return "fair";
  if (q === "poor" || q === 1) return "poor";
  if (q === "lost" || q === 0) return "lost";
  return "unknown";
}
