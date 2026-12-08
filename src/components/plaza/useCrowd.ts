import { useEffect, useRef, useState } from "react";
import type { Skin } from "./Character";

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

export type Crowd = { agents: Array<Agent>; walkTo: (x: number, y: number) => void };

/** Y is weighted more for distance checks (depth is compressed). */
const Y_W = 1.8;
const SPEED = 18;
const NEAR = 14;

const findMe = (crowd: Array<Agent>): Agent | undefined => crowd.find((p) => p.id === "me");

// Moves one character towards its target and updates its walking state and facing.
function step(p: Agent, dt: number): void {
  const startX = p.x;
  const startY = p.y;
  const dx = p.tx - p.x;
  const dy = p.ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d > 0.3) {
    const m = Math.min(d, SPEED * dt);
    p.x += (dx / d) * m;
    p.y += (dy / d) * m;
  }
  p.moving = Math.hypot(p.x - startX, p.y - startY) > 0.02;
  if (p.moving && Math.abs(p.x - startX) > 0.01) {
    p.facing = p.x < startX ? "left" : "right";
  }
}

// Auto look-at: an idle character turns to the nearest neighbour within range ("me" wins).
function lookAt(p: Agent, crowd: Array<Agent>, me: Agent | undefined): void {
  if (p.moving) {
    return;
  }
  const others = crowd.filter((o) => o !== p && Math.hypot(o.x - p.x, (o.y - p.y) * Y_W) < NEAR);
  const nearest = others.toSorted(
    (u, v) => Math.hypot(u.x - p.x, u.y - p.y) - Math.hypot(v.x - p.x, v.y - p.y),
  )[0];
  const pref = me !== undefined && others.includes(me) ? me : nearest;
  if (pref !== undefined && Math.abs(pref.x - p.x) > 0.5) {
    p.facing = pref.x < p.x ? "left" : "right";
  }
}

export function useCrowd(initial: Array<Agent>): Crowd {
  const ref = useRef(initial.map((a) => structuredClone(a)));
  const [agents, setAgents] = useState(ref.current);
  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const tick = (t: number): void => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const crowd = ref.current;
      for (const p of crowd) {
        step(p, dt);
      }
      const me = findMe(crowd);
      for (const p of crowd) {
        lookAt(p, crowd, me);
      }
      setAgents(crowd.map((p) => structuredClone(p)));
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
      me.tx = x;
      me.ty = y;
    }
  };
  return { agents, walkTo };
}
