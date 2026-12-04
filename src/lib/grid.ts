// The cover stage is the Figma frame: 1379 × 800, 12 columns with 20 px gutters, two rows.
// A photo is placed by row (1 top / 2 bottom), column (1–12) and width in columns (2–12).
// Height defaults to 263 px (a 4:5 photo two columns wide); "shift" nudges it up or down.
// Old covers can still give exact Figma px (x, y, w, h) instead.
export const W = 1379, H = 800, COLS = 12, GUTTER = 20;
const GRID = 1360; // the 12 columns span 1360 px of the 1379 px stage (as in Figma)
export const COL = (GRID - GUTTER * (COLS - 1)) / COLS; // 95
export const ROW_Y = { 1: 30, 2: 391 } as const;
export const ROW_H = 263;
type Cell = { row?: number; col?: number; span?: number; height?: number; shift?: number; x?: number; y?: number; w?: number; h?: number };
export const box = (c: Cell) => {
  // exact Figma px win when given
  // (a photo never runs past the right edge of the grid, so it can't make the page scroll sideways)
  if (c.w != null && c.x != null) return { x: c.x, y: c.y ?? 0, w: Math.min(c.w, GRID - c.x), h: c.h ?? ROW_H };
  if (c.col != null) {
    const span = Math.min(COLS, Math.max(1, c.span ?? 2));
    const col = Math.min(COLS - span + 1, Math.max(1, c.col));
    return {
      x: (col - 1) * (COL + GUTTER),
      y: (ROW_Y[(c.row === 2 ? 2 : 1) as 1 | 2]) + (c.shift ?? 0),
      w: span * COL + (span - 1) * GUTTER,
      h: c.height ?? ROW_H,
    };
  }
  return { x: c.x ?? 0, y: c.y ?? 0, w: c.w ?? 210, h: c.h ?? ROW_H };
};
