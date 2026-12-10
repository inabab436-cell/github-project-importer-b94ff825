// Plaza camera: the world is drawn at its normal size (no zoom) and is larger than the screen,
// so it slides to keep the followed character in view.
// Everything is measured in stage units: the centre bay is 0..100 on both axes, the side bays
// widen it on x and the upper sky extends it above y = 0.
import { SKY_EXTRA } from "./sceneLayers";
import type { Orientation } from "./sceneLayers";
import { floorTop } from "./wallLine";

/** The point of the world the camera looks at, in stage units. */
export type Camera = { x: number; y: number };

export const WORLD = { minX: -100, maxX: 200, minY: -SKY_EXTRA, maxY: 100 };

/** Characters stay a little inside the side edges; the wall line (wallLine.ts) bounds them above. */
const WALK = { minX: WORLD.minX + 4, maxX: WORLD.maxX - 4, maxY: 100 };
/** Aim a little above the feet so the whole body sits near the middle of the screen. */
const BODY_LIFT = 8;
/** Higher is snappier; the camera eases towards its goal instead of jumping. */
const EASE = 3.5;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

// Nearest walkable point to a tapped point: on the floor, never on or above the wall.
export function walkTarget(x: number, y: number, orientation: Orientation): Camera {
  const wx = clamp(x, WALK.minX, WALK.maxX);
  return { x: wx, y: clamp(y, floorTop(wx, orientation), WALK.maxY) };
}

// Where the camera wants to look for a character standing at (fx, fy).
export function cameraGoal(fx: number, fy: number): Camera {
  return { x: fx, y: fy - BODY_LIFT };
}

// One smoothing step from the current focus towards the goal.
export function followCamera(cam: Camera, goal: Camera, dt: number): Camera {
  const k = 1 - Math.exp(-EASE * dt);
  return { x: cam.x + (goal.x - cam.x) * k, y: cam.y + (goal.y - cam.y) * k };
}

/** The part of the world the screen shows, in stage units. */
export type View = { w: number; h: number };

// Hand drag: moves the focus against the drag (dx, dy in stage units), so the world follows the
// finger. The focus is first pulled inside the range the screen can really show, so a drag
// never has a dead zone at the world's edges.
export function panCamera(cam: Camera, dx: number, dy: number, view: View): Camera {
  const minX = WORLD.minX + view.w / 2;
  const maxX = WORLD.maxX - view.w / 2;
  const minY = WORLD.minY + view.h / 2;
  const maxY = WORLD.maxY - view.h / 2;
  return {
    x: clamp(clamp(cam.x, minX, maxX) - dx, minX, maxX),
    y: clamp(clamp(cam.y, minY, maxY) - dy, minY, maxY),
  };
}

// Slides the world so the focus is mid-screen; the clamps stop at the world's edges.
// --plaza-sw / --plaza-sh are the stage size on screen (src/styles.css).
export function cameraTransform(cam: Camera): string {
  const sw = "var(--plaza-sw)";
  const sh = "var(--plaza-sh)";
  const tx = `clamp(calc(100cqw - ${WORLD.maxX / 100} * ${sw}), calc(50cqw - ${cam.x / 100} * ${sw}), calc(${-WORLD.minX / 100} * ${sw}))`;
  const ty = `clamp(calc(100cqh - ${WORLD.maxY / 100} * ${sh}), calc(50cqh - ${cam.y / 100} * ${sh}), calc(${-WORLD.minY / 100} * ${sh}))`;
  return `translate(${tx}, ${ty})`;
}
