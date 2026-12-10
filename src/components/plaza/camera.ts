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
export const MAX_ZOOM = 4;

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

/** The screen's size in stage units at normal size (zoom 1): its pixels over the stage's layout size. */
export type View = { w: number; h: number };

// The part of the world the screen shows at the camera's zoom.
const shown = (cam: Camera, view: View): View => ({ w: view.w / cam.zoom, h: view.h / cam.zoom });

// One axis of the focus: kept where the screen shows only world, or on the world's middle when
// the screen shows more than the whole world on that axis.
function focusOnAxis(value: number, min: number, max: number, seen: number): number {
  if (seen >= max - min) {
    return (min + max) / 2;
  }
  return clamp(value, min + seen / 2, max - seen / 2);
}

// The focus pulled inside the range the screen can really show.
function visibleFocus(cam: Camera, view: View): Point {
  const seen = shown(cam, view);
  return {
    x: focusOnAxis(cam.x, WORLD.minX, WORLD.maxX, seen.w),
    y: focusOnAxis(cam.y, WORLD.minY, WORLD.maxY, seen.h),
  };
}

// Hand drag: moves the focus against the drag, so the world follows the finger. (dx, dy) is the
// drag on screen in View units. The focus is first pulled inside the range the screen can really
// show, so a drag never has a dead zone at the world's edges.
// Gestures are computed from the camera itself, never from the stage's box on screen: several
// pointer events arrive between two renders, and that box still shows the previous camera.
export function panCamera(cam: Camera, dx: number, dy: number, view: View): Camera {
  const seen = visibleFocus(cam, view);
  const moved = { x: seen.x - dx / cam.zoom, y: seen.y - dy / cam.zoom, zoom: cam.zoom };
  return { ...visibleFocus(moved, view), zoom: cam.zoom };
}

// Furthest zoom out: the whole world fits on the screen (the backdrop of .plaza-root fills the
// rest), so the user can pinch freely from the full plaza down to a close-up.
export function minZoom(view: View): number {
  return Math.min(view.w / (WORLD.maxX - WORLD.minX), view.h / (WORLD.maxY - WORLD.minY));
}

// User zoom (pinch, wheel, buttons): multiplies the zoom by `factor` within its limits and keeps
// the world point under `at` at the same place on screen. `at` is the fingers' or the cursor's
// offset from the middle of the screen, in View units.
export function zoomCamera(cam: Camera, factor: number, at: Point, view: View): Camera {
  const zoom = clamp(cam.zoom * factor, minZoom(view), MAX_ZOOM);
  const seen = visibleFocus(cam, view);
  const moved = {
    x: seen.x + at.x / cam.zoom - at.x / zoom,
    y: seen.y + at.y / cam.zoom - at.y / zoom,
    zoom,
  };
  return { ...visibleFocus(moved, view), zoom };
}

// One axis of the camera's slide: the focus mid-screen, stopped at the world's edges, or the
// world centred when it is smaller than the screen on that axis (lo > hi, focus on its middle).
function slide(screen: string, size: string, focus: number, min: number, max: number): string {
  const lo = `calc(${screen} - ${max / 100} * ${size})`;
  const hi = `calc(${-min / 100} * ${size})`;
  return `clamp(min(${lo}, ${hi}), calc(${screen} / 2 - ${focus / 100} * ${size}), max(${lo}, ${hi}))`;
}

// Slides the world so the focus is mid-screen and scales it by the user's zoom about its top-left
// corner (transform-origin 0 0 in src/styles.css); the clamps stop at the world's edges, and
// centre the world on an axis where it is smaller than the screen (lo > hi, focus on its middle).
// --plaza-sw / --plaza-sh are the stage size on screen (src/styles.css).
export function cameraTransform(cam: Camera): string {
  const sw = `calc(var(--plaza-sw) * ${cam.zoom})`;
  const sh = `calc(var(--plaza-sh) * ${cam.zoom})`;
  const tx = slide("100cqw", sw, cam.x, WORLD.minX, WORLD.maxX);
  const ty = slide("100cqh", sh, cam.y, WORLD.minY, WORLD.maxY);
  return `translate(${tx}, ${ty}) scale(${cam.zoom})`;
}
