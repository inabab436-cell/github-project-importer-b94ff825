// Gold staff lines that bridge the gap in the floor art of the side bays (the centre bay has the circle there).
// Coordinates are pixels of that orientation's floor.webp: each line runs from the end of the drawn left line
// to the start of the drawn right line; slopes are the drawn lines' directions at those ends.
import type { Orientation } from "./sceneLayers";

export type FloorLine = { x0: number; y0: number; x1: number; y1: number };
export type FloorLines = {
  width: number;
  height: number;
  thickness: number;
  handle: number;
  slopeStart: number;
  slopeEnd: number;
  lines: Array<FloorLine>;
};

export const FLOOR_LINES: Record<Orientation, FloorLines> = {
  landscape: {
    width: 2560,
    height: 687,
    thickness: 8.5,
    handle: 280,
    slopeStart: -0.3,
    slopeEnd: -0.22,
    lines: [
      { x0: 820, y0: 381, x1: 1740, y1: 306.5 },
      { x0: 820, y0: 408, x1: 1740, y1: 329 },
      { x0: 820, y0: 434, x1: 1740, y1: 353 },
      { x0: 820, y0: 464.5, x1: 1740, y1: 378.5 },
      { x0: 820, y0: 496, x1: 1740, y1: 407 },
    ],
  },
  portrait: {
    width: 1440,
    height: 1956,
    thickness: 6.5,
    handle: 220,
    slopeStart: -0.3,
    slopeEnd: -0.18,
    lines: [
      { x0: 360, y0: 563, x1: 1100, y1: 512 },
      { x0: 360, y0: 581.5, x1: 1100, y1: 526.5 },
      { x0: 360, y0: 602, x1: 1100, y1: 544 },
      { x0: 360, y0: 624, x1: 1100, y1: 562 },
      { x0: 360, y0: 646.5, x1: 1100, y1: 582.5 },
    ],
  },
};

// One smooth curve per line, leaving and arriving in the direction of the drawn lines.
export function floorLinePath(line: FloorLine, set: FloorLines): string {
  const h = set.handle;
  const c1 = `${line.x0 + h} ${line.y0 + set.slopeStart * h}`;
  const c2 = `${line.x1 - h} ${line.y1 - set.slopeEnd * h}`;
  return `M ${line.x0} ${line.y0} C ${c1}, ${c2}, ${line.x1} ${line.y1}`;
}
