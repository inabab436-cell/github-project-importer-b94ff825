// Plaza camera: the world (scene + characters) is zoomed in and slides so the followed character stays in view.
// x / y are the world's offset in % of the screen; the world never slides far enough to show past its edges.

export type Camera = { x: number; y: number };

/** How far the world is zoomed in; above 1 so the camera has room to travel. */
export const ZOOM = 1.4;
/** Aim a little above the feet so the whole body sits near the middle of the screen. */
const BODY_LIFT = 8;
/** Higher is snappier; the camera eases towards its goal instead of jumping. */
const EASE = 3.5;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

// Offset that centres the point (fx, fy), given in % of the world, without leaving the world.
export function cameraGoal(fx: number, fy: number): Camera {
  const min = 100 - 100 * ZOOM;
  return {
    x: clamp(50 - ZOOM * fx, min, 0),
    y: clamp(50 - ZOOM * (fy - BODY_LIFT), min, 0),
  };
}

// One smoothing step from the current offset towards the goal.
export function followCamera(cam: Camera, goal: Camera, dt: number): Camera {
  const k = 1 - Math.exp(-EASE * dt);
  return { x: cam.x + (goal.x - cam.x) * k, y: cam.y + (goal.y - cam.y) * k };
}

export function cameraTransform(cam: Camera): string {
  return `translate(${cam.x}%, ${cam.y}%) scale(${ZOOM})`;
}
