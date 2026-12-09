// Where the wall meets the floor. The wall curves, so its base is not one height: it sits highest
// on screen in the middle of a bay and comes down towards the bay's sides.
// Measured from the bottom edge of each orientation's wall.webp, every 5 stage units across the
// centre bay; re-measure when the wall layer is re-cut or moved.
import type { Orientation } from "./sceneLayers";

const STEP = 5;
/** Feet stop this far (stage units) in front of the wall base. */
const MARGIN = 1;

const WALL_BASE: Record<Orientation, Array<number>> = {
  landscape: [
    66.7, 65.5, 64.2, 62.8, 58.6, 57.2, 56.5, 56.0, 55.5, 53.7, 53.3, 53.7, 55.5, 56.1, 56.5, 57.2,
    58.6, 62.8, 64.2, 65.5, 66.7,
  ],
  portrait: [
    31.0, 30.0, 29.5, 28.0, 27.5, 27.2, 27.2, 27.1, 26.8, 26.1, 25.9, 26.1, 26.8, 27.1, 27.2, 27.2,
    27.5, 28.0, 29.5, 30.0, 31.0,
  ],
};

export function currentOrientation(): Orientation {
  if (typeof window === "undefined") {
    return "landscape";
  }
  return window.matchMedia("(orientation: portrait)").matches ? "portrait" : "landscape";
}

// The side bays are the centre bay mirrored, so the wall line repeats mirrored every 100 units.
function bayX(x: number): number {
  const wrapped = ((x % 200) + 200) % 200;
  return wrapped > 100 ? 200 - wrapped : wrapped;
}

// Highest point (smallest y) a character's feet may reach at this x.
export function floorTop(x: number, orientation: Orientation): number {
  const line = WALL_BASE[orientation];
  const pos = bayX(x) / STEP;
  const i = Math.min(line.length - 2, Math.floor(pos));
  const from = line[i] ?? 0;
  const to = line[i + 1] ?? from;
  return from + (to - from) * (pos - i) + MARGIN;
}
