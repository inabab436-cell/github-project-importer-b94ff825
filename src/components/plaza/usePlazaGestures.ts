// Hand gestures on the plaza: tap to walk, drag to slide the camera, pinch / mouse wheel /
// buttons to zoom. All points are converted to stage units against the stage's on-screen box,
// which already includes the camera's slide and zoom.
import { useEffect, useRef } from "react";
import type { MouseEvent, PointerEvent, RefObject } from "react";
import type { Point, View } from "./camera";
import type { Crowd } from "./useCrowd";

/** Pixels a press must move before it counts as a drag rather than a tap. */
const DRAG_START = 6;
/** Wheel sensitivity: zoom follows how far the wheel moved, not how many events fired. */
const WHEEL_ZOOM = 0.0015;
/** One press of a zoom button. */
export const ZOOM_STEP = 1.3;
/** Taps above this height (stage units) are sky, not floor. */
const TAP_MIN_Y = 25;

type Frame = { rect: DOMRect; view: View };

export type PlazaGestures = {
  rootRef: RefObject<HTMLElement | null>;
  onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLElement>) => void;
  onPointerEnd: (e: PointerEvent<HTMLElement>) => void;
  onClick: (e: MouseEvent<HTMLElement>) => void;
  /** Zooms by `factor` around the middle of the screen. */
  zoomStep: (factor: number) => void;
};

const toWorld = (x: number, y: number, rect: DOMRect): Point => ({
  x: ((x - rect.left) / rect.width) * 100,
  y: ((y - rect.top) / rect.height) * 100,
});

// The first two fingers on the screen: their middle point and how far apart they are.
function pinchOf(pointers: Map<number, Point>): { centre: Point; spread: number } | null {
  const [a, b] = [...pointers.values()];
  if (a === undefined || b === undefined) {
    return null;
  }
  return {
    centre: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    spread: Math.hypot(a.x - b.x, a.y - b.y),
  };
}

export function usePlazaGestures(
  stageRef: RefObject<HTMLElement | null>,
  crowd: Pick<Crowd, "walkTo" | "panBy" | "zoomBy">,
): PlazaGestures {
  const { walkTo, panBy, zoomBy } = crowd;
  const rootRef = useRef<HTMLElement | null>(null);
  const pointers = useRef(new Map<number, Point>());
  /** The current press has moved (or became a pinch), so it is not a tap. */
  const movedRef = useRef(false);
  /** The press that just ended was a drag or pinch: swallow its click. */
  const draggedRef = useRef(false);

  const measure = (): Frame | null => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (root === null || stage === null) {
      return null;
    }
    const rect = stage.getBoundingClientRect();
    return {
      rect,
      view: {
        w: (root.clientWidth / rect.width) * 100,
        h: (root.clientHeight / rect.height) * 100,
      },
    };
  };

  const slide = (from: Point, to: Point, frame: Frame): void => {
    panBy(
      ((to.x - from.x) / frame.rect.width) * 100,
      ((to.y - from.y) / frame.rect.height) * 100,
      frame.view,
    );
  };

  // Mouse wheel and trackpad pinch (a wheel event with ctrl): zoom around the cursor.
  // Native listener, because React's onWheel is passive and cannot stop the page from zooming.
  useEffect(() => {
    const root = rootRef.current;
    const onWheel = (e: WheelEvent): void => {
      e.preventDefault();
      const stage = stageRef.current;
      if (stage === null || root === null) {
        return;
      }
      const rect = stage.getBoundingClientRect();
      const lines = e.deltaMode === 1 ? 16 : 1;
      const dy = e.deltaY * (e.deltaMode === 2 ? 100 : lines);
      zoomBy(Math.exp(-dy * WHEEL_ZOOM), toWorld(e.clientX, e.clientY, rect), {
        w: (root.clientWidth / rect.width) * 100,
        h: (root.clientHeight / rect.height) * 100,
      });
    };
    root?.addEventListener("wheel", onWheel, { passive: false });
    return (): void => {
      root?.removeEventListener("wheel", onWheel);
    };
  }, [stageRef, zoomBy]);

  const onPointerDown = (e: PointerEvent<HTMLElement>): void => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      movedRef.current = false;
      draggedRef.current = false;
    } else {
      movedRef.current = true;
    }
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>): void => {
    const prev = pointers.current.get(e.pointerId);
    const frame = measure();
    if (prev === undefined || frame === null) {
      return;
    }
    const now = { x: e.clientX, y: e.clientY };
    if (pointers.current.size === 1) {
      // One finger: a press that moves more than a few pixels slides the plaza instead of walking.
      if (!movedRef.current && Math.hypot(now.x - prev.x, now.y - prev.y) < DRAG_START) {
        return;
      }
      if (!movedRef.current) {
        movedRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      pointers.current.set(e.pointerId, now);
      slide(prev, now, frame);
      return;
    }
    // Two fingers: the plaza follows their middle point and zooms with their spread.
    const before = pinchOf(pointers.current);
    pointers.current.set(e.pointerId, now);
    const after = pinchOf(pointers.current);
    if (before === null || after === null) {
      return;
    }
    slide(before.centre, after.centre, frame);
    if (before.spread > 0 && after.spread > 0) {
      zoomBy(
        after.spread / before.spread,
        toWorld(before.centre.x, before.centre.y, frame.rect),
        frame.view,
      );
    }
  };

  const onPointerEnd = (e: PointerEvent<HTMLElement>): void => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      draggedRef.current = movedRef.current;
      movedRef.current = false;
    }
  };

  const onClick = (e: MouseEvent<HTMLElement>): void => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    // Tap anywhere on the floor to walk.
    const frame = measure();
    if (frame === null) {
      return;
    }
    const point = toWorld(e.clientX, e.clientY, frame.rect);
    if (point.y > TAP_MIN_Y) {
      walkTo(point.x, point.y);
    }
  };

  const zoomStep = (factor: number): void => {
    const root = rootRef.current;
    const frame = measure();
    if (root === null || frame === null) {
      return;
    }
    const box = root.getBoundingClientRect();
    zoomBy(
      factor,
      toWorld(box.left + box.width / 2, box.top + box.height / 2, frame.rect),
      frame.view,
    );
  };

  return { rootRef, onPointerDown, onPointerMove, onPointerEnd, onClick, zoomStep };
}
