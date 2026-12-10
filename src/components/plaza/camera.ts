// Plaza camera: the world opens at its normal size (zoom 1) and is larger than the screen,
// so it slides to keep the followed character in view; only the user changes the zoom.
// Everything is measured in stage units: the centre bay is 0..100 on both axes, the side bays
// widen it on x and the upper sky extends it above y = 0.
import { SKY_EXTRA } from "./sceneLayers";
import type { Orientation } from "./sceneLayers";
import { floorTop } from "./wallLine";

/** A point of the world, in stage units. */
export type Point = { x: number; y: number };
/** The point of the world the camera looks at, and how much the user zoomed (1 = normal size). */
export type Camera = Point & { zoom: number };

/** Closest the user can zoom in; how far out depends on the screen (minZoom). */
export const MAX_ZOOM = 2.5;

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
export function walkTarget(x: number, y: number, orientation: Orientation): Point {
  const wx = clamp(x, WALK.minX, WALK.maxX);
  return { x: wx, y: clamp(y, floorTop(wx, orientation), WALK.maxY) };
}

// Where the camera wants to look for a character standing at (fx, fy).
export function cameraGoal(fx: number, fy: number): Point {
  return { x: fx, y: fy - BODY_LIFT };
}

// One smoothing step from the current focus towards the goal.
export function followCamera(cam: Camera, goal: Point, dt: number): Camera {
  const k = 1 - Math.exp(-EASE * dt);
  return { x: cam.x + (goal.x - cam.x) * k, y: cam.y + (goal.y - cam.y) * k, zoom: cam.zoom };
}

/** The part of the world the screen shows at the current zoom, in stage units. */
export type View = { w: number; h: number };

// Hand drag: moves the focus against the drag (dx, dy in stage units), so the world follows the
// finger. The focus is first pulled inside the range the screen can really show, so a drag
// never has a dead zone at the world's edges.
export function panCamera(cam: Camera, dx: number, dy: number, view: View): Camera {
  const seen = visibleFocus(cam, view);
  return { ...visibleFocus({ x: seen.x - dx, y: seen.y - dy }, view), zoom: cam.zoom };
}

// The focus pulled inside the range the screen can really show.
function visibleFocus(focus: Point, view: View): Point {
  return {
    x: clamp(focus.x, WORLD.minX + view.w / 2, WORLD.maxX - view.w / 2),
    y: clamp(focus.y, WORLD.minY + view.h / 2, WORLD.maxY - view.h / 2),
  };
}

// Furthest zoom out: the whole screen still shows the world, never anything past its edges.
export function minZoom(cam: Camera, view: View): number {
  return Math.max(
    (view.w * cam.zoom) / (WORLD.maxX - WORLD.minX),
    (view.h * cam.zoom) / (WORLD.maxY - WORLD.minY),
  );
}

// User zoom (pinch, wheel, buttons): multiplies the zoom by `factor` within its limits and keeps
// the world point `anchor` (under the fingers or the cursor) at the same place on screen.
export function zoomCamera(cam: Camera, factor: number, anchor: Point, view: View): Camera {
  const zoom = clamp(cam.zoom * factor, minZoom(cam, view), MAX_ZOOM);
  const k = zoom / cam.zoom;
  const seen = visibleFocus(cam, view);
  const focus = { x: anchor.x + (seen.x - anchor.x) / k, y: anchor.y + (seen.y - anchor.y) / k };
  return { ...visibleFocus(focus, { w: view.w / k, h: view.h / k }), zoom };
}

// Slides the world so the focus is mid-screen and scales it by the user's zoom about its top-left
// corner (transform-origin 0 0 in src/styles.css); the clamps stop at the world's edges.
// --plaza-sw / --plaza-sh are the stage size on screen (src/styles.css).
export function cameraTransform(cam: Camera): string {
  const sw = `calc(var(--plaza-sw) * ${cam.zoom})`;
  const sh = `calc(var(--plaza-sh) * ${cam.zoom})`;
  const tx = `clamp(calc(100cqw - ${WORLD.maxX / 100} * ${sw}), calc(50cqw - ${cam.x / 100} * ${sw}), calc(${-WORLD.minX / 100} * ${sw}))`;
  const ty = `clamp(calc(100cqh - ${WORLD.maxY / 100} * ${sh}), calc(50cqh - ${cam.y / 100} * ${sh}), calc(${-WORLD.minY / 100} * ${sh}))`;
  return `translate(${tx}, ${ty}) scale(${cam.zoom})`;
}
