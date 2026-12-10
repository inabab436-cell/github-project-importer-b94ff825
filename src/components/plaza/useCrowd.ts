import { useCallback, useEffect, useRef, useState } from "react";
import type { Skin } from "./Character";
import { cameraGoal, followCamera, panCamera, walkTarget, zoomCamera } from "./camera";
import type { Camera, Point, View } from "./camera";
import type { Orientation } from "./sceneLayers";
import { currentOrientation, floorTop } from "./wallLine";

export type Agent = {
  id: string;
  skin: Skin;
  x: number;
  y: number;
  tx: number;
  ty: number;
  facing: "left" | "right";
  moving: boolean;
  bubble?: string | undefined;
};

export type Crowd = {
  agents: Array<Agent>;
  /** Follows "me" while it walks, until the user drags the plaza by hand. */
  camera: Camera;
  walkTo: (x: number, y: number) => void;
  /** Hand drag: slides the camera by (dx, dy), in View units on screen, and stops following until the next walk. */
  panBy: (dx: number, dy: number, view: View) => void;
  /** User zoom: scales by `factor` around `at`, an offset from mid-screen in View units; also stops following. */
  zoomBy: (factor: number, at: Point, view: View) => void;
};

/** Y is weighted more for distance checks (depth is compressed). */
const Y_W = 1.8;
export const SPEED = 24;
const NEAR = 14;

const findMe = (crowd: Array<Agent>): Agent | undefined => crowd.find((p) => p.id === "me");

// Moves one character towards its target and updates its walking state and facing.
// The wall line is enforced on every step, so a path that would cut across the curved wall
// slides along its base instead.
export function step(p: Agent, dt: number, orientation: Orientation): void {
  const startX = p.x;
  const startY = p.y;
  p.ty = Math.max(p.ty, floorTop(p.tx, orientation));
  const dx = p.tx - p.x;
  const dy = p.ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d > 0.3) {
    const m = Math.min(d, SPEED * dt);
    p.x += (dx / d) * m;
    p.y += (dy / d) * m;
  }
  p.y = Math.max(p.y, floorTop(p.x, orientation));
  p.moving = Math.hypot(p.x - startX, p.y - startY) > 0.02;
  if (p.moving && Math.abs(p.x - startX) > 0.01) {
    p.facing = p.x < startX ? "left" : "right";
  }
}

// Auto look-at: every character, walking or standing, turns to the nearest neighbour within
// range ("me" wins), so two characters passing each other look at one another. Out of range a
// walker keeps facing where it walks (set in step) and a standing one keeps its last look.
function lookAt(p: Agent, crowd: Array<Agent>, me: Agent | undefined): void {
  const others = crowd.filter((o) => o !== p && Math.hypot(o.x - p.x, (o.y - p.y) * Y_W) < NEAR);
  const nearest = others.toSorted(
    (u, v) => Math.hypot(u.x - p.x, u.y - p.y) - Math.hypot(v.x - p.x, v.y - p.y),
  )[0];
  const pref = me !== undefined && others.includes(me) ? me : nearest;
  if (pref !== undefined && Math.abs(pref.x - p.x) > 0.5) {
    p.facing = pref.x < p.x ? "left" : "right";
  }
}

export function lookAtEachOther(crowd: Array<Agent>): void {
  const me = findMe(crowd);
  for (const p of crowd) {
    lookAt(p, crowd, me);
  }
}

export function useCrowd(initial: Array<Agent>): Crowd {
  const ref = useRef(initial.map((a) => structuredClone(a)));
  const [agents, setAgents] = useState(ref.current);
  const camRef = useRef<Camera>({ x: 0, y: 0, zoom: 1 });
  const followRef = useRef(true);
  const [camera, setCamera] = useState<Camera>(() => {
    const me = findMe(ref.current);
    const start = { ...(me === undefined ? cameraGoal(50, 50) : cameraGoal(me.x, me.y)), zoom: 1 };
    camRef.current = start;
    return start;
  });
  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const tick = (t: number): void => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const crowd = ref.current;
      const orientation = currentOrientation();
      for (const p of crowd) {
        step(p, dt, orientation);
      }
      lookAtEachOther(crowd);
      const me = findMe(crowd);
      setAgents(crowd.map((p) => structuredClone(p)));
      if (me !== undefined && followRef.current) {
        camRef.current = followCamera(camRef.current, cameraGoal(me.x, me.y), dt);
        setCamera(camRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
    };
  }, []);
  const walkTo = (x: number, y: number): void => {
    const me = findMe(ref.current);
    if (me !== undefined) {
      const target = walkTarget(x, y, currentOrientation());
      me.tx = target.x;
      me.ty = target.y;
      followRef.current = true;
    }
  };
  const panBy = useCallback((dx: number, dy: number, view: View): void => {
    followRef.current = false;
    camRef.current = panCamera(camRef.current, dx, dy, view);
    setCamera(camRef.current);
  }, []);
  const zoomBy = useCallback((factor: number, at: Point, view: View): void => {
    followRef.current = false;
    camRef.current = zoomCamera(camRef.current, factor, at, view);
    setCamera(camRef.current);
  }, []);
  return { agents, camera, walkTo, panBy, zoomBy };
}
