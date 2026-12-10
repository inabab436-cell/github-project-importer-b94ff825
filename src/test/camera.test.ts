import { describe, expect, it } from "vitest";
import {
  MAX_ZOOM,
  WORLD,
  cameraTransform,
  followCamera,
  panCamera,
  walkTarget,
  zoomCamera,
} from "@/components/plaza/camera";
import { lookAtEachOther, step } from "@/components/plaza/useCrowd";
import type { Agent } from "@/components/plaza/useCrowd";
import { floorTop } from "@/components/plaza/wallLine";

describe("plaza camera", () => {
  it("shows the plaza at its normal size until the user zooms", () => {
    expect(cameraTransform({ x: 50, y: 50, zoom: 1 })).toContain("scale(1)");
    expect(followCamera({ x: 50, y: 50, zoom: 1.7 }, { x: 90, y: 60 }, 0.016).zoom).toBe(1.7);
  });

  it("makes the plaza three bays wide with extra sky above", () => {
    expect(WORLD.maxX - WORLD.minX).toBe(300);
    expect(WORLD.minY).toBeLessThan(0);
  });

  it("keeps a character inside the plaza and off the wall when tapping outside", () => {
    const farLeft = walkTarget(-500, 80, "portrait");
    expect(farLeft.x).toBeGreaterThan(WORLD.minX);
    const farRight = walkTarget(900, 80, "portrait");
    expect(farRight.x).toBeLessThan(WORLD.maxX);
    expect(walkTarget(150, 80, "portrait")).toEqual({ x: 150, y: 80 });
    expect(walkTarget(50, 400, "portrait").y).toBe(100);
  });

  it("never lets a tap on the wall send a character above the wall base", () => {
    // Wall base measured on the artwork: bay middle and bay sides, in stage units.
    expect(walkTarget(50, 10, "portrait").y).toBeGreaterThan(25.9);
    expect(walkTarget(0, 10, "portrait").y).toBeGreaterThan(31);
    expect(walkTarget(100, 10, "portrait").y).toBeGreaterThan(31);
    expect(walkTarget(190, 10, "portrait").y).toBeGreaterThan(29.5);
    expect(walkTarget(-90, 10, "portrait").y).toBeGreaterThan(29.5);
    expect(walkTarget(50, 30, "landscape").y).toBeGreaterThan(53.3);
    expect(walkTarget(100, 30, "landscape").y).toBeGreaterThan(66.7);
    expect(walkTarget(-100 + 15, 30, "landscape").y).toBeGreaterThan(62.8);
  });

  it("keeps a walking character under the wall when the straight path crosses it", () => {
    for (const orientation of ["portrait", "landscape"] as const) {
      const y = floorTop(50, orientation);
      const walker: Agent = {
        id: "me",
        skin: "boyBlack",
        x: 50,
        y,
        tx: 150,
        ty: y,
        facing: "right",
        moving: false,
      };
      for (let i = 0; i < 2000; i += 1) {
        step(walker, 0.016, orientation);
        expect(walker.y).toBeGreaterThanOrEqual(floorTop(walker.x, orientation));
      }
      expect(walker.x).toBeCloseTo(150, 0);
    }
  });

  it("slides the plaza with a hand drag and stops at the world's edges", () => {
    const view = { w: 100, h: 60 };
    // Dragging the finger right and down brings the left and upper part of the world into view.
    expect(panCamera({ x: 50, y: 50, zoom: 1 }, 10, 5, view)).toEqual({ x: 40, y: 45, zoom: 1 });
    expect(panCamera({ x: 50, y: 50, zoom: 1 }, 900, 900, view)).toEqual({
      x: WORLD.minX + 50,
      y: WORLD.minY + 30,
      zoom: 1,
    });
    expect(panCamera({ x: 50, y: 50, zoom: 1 }, -900, -900, view)).toEqual({
      x: WORLD.maxX - 50,
      y: 70,
      zoom: 1,
    });
    // A focus parked past the visible range (character at the edge) responds to the drag at once.
    expect(panCamera({ x: 196, y: 50, zoom: 1 }, 10, 0, view).x).toBe(140);
  });

  it("zooms in and out around the point under the fingers", () => {
    const view = { w: 100, h: 60 };
    const cam = { x: 50, y: 50, zoom: 1 };
    // Fingers in the middle of the screen: the focus stays put.
    expect(zoomCamera(cam, 2, { x: 0, y: 0 }, view)).toEqual({ x: 50, y: 50, zoom: 2 });
    // Fingers 20 units right of the middle sit on world x = 70; it stays under them, so at
    // zoom 2 the focus is 10 world units to its left.
    expect(zoomCamera(cam, 2, { x: 20, y: 0 }, view)).toEqual({ x: 60, y: 50, zoom: 2 });
    const back = zoomCamera(zoomCamera(cam, 2, { x: 20, y: 0 }, view), 0.5, { x: 20, y: 0 }, view);
    expect(back).toEqual(cam);
  });

  it("zooms freely from a close-up out to the whole plaza on screen", () => {
    const view = { w: 100, h: 60 };
    const cam = { x: 50, y: 50, zoom: 1 };
    expect(zoomCamera(cam, 100, { x: 0, y: 0 }, view).zoom).toBe(MAX_ZOOM);
    const out = zoomCamera(cam, 0.001, { x: 30, y: -10 }, view);
    const shownH = view.h / out.zoom;
    const shownW = view.w / out.zoom;
    // Fully zoomed out, the screen shows the whole width and the whole height of the world.
    expect(shownW).toBeCloseTo(WORLD.maxX - WORLD.minX, 6);
    expect(shownH).toBeGreaterThanOrEqual(WORLD.maxY - WORLD.minY);
    // The world sits in the middle of the screen on the axis where it is smaller than it.
    expect(out.x).toBeCloseTo((WORLD.minX + WORLD.maxX) / 2, 6);
    expect(out.y).toBeCloseTo((WORLD.minY + WORLD.maxY) / 2, 6);
    // Dragging cannot push a world that already fits off its centre.
    expect(panCamera(out, 40, 40, view)).toEqual(out);
  });

  it("drags the world with the finger at any zoom", () => {
    // Zoomed in twice, a 10-unit drag on screen moves the world by 5 of its own units.
    expect(panCamera({ x: 50, y: 50, zoom: 2 }, 10, 0, { w: 100, h: 60 }).x).toBe(45);
  });

  it("eases towards the character instead of jumping", () => {
    const start = { x: 50, y: 50, zoom: 1 };
    const goal = { x: 180, y: 70 };
    const next = followCamera(start, goal, 0.016);
    expect(next.x).toBeGreaterThan(start.x);
    expect(next.x).toBeLessThan(goal.x);
    let cam = start;
    for (let i = 0; i < 600; i += 1) {
      cam = followCamera(cam, goal, 0.016);
    }
    expect(cam.x).toBeCloseTo(goal.x, 1);
    expect(cam.y).toBeCloseTo(goal.y, 1);
  });
});

const agent = (id: string, x: number, tx: number): Agent => ({
  id,
  skin: "boyBlack",
  x,
  y: 70,
  tx,
  ty: 70,
  facing: "right",
  moving: false,
});

describe("plaza characters", () => {
  it("makes two characters look at each other while one walks past the other", () => {
    const walker = agent("me", 20, 80);
    const stander = agent("friend", 50, 50);
    const crowd = [walker, stander];
    const tick = (): void => {
      step(walker, 0.016, "portrait");
      step(stander, 0.016, "portrait");
      lookAtEachOther(crowd);
    };
    while (walker.x < 45) {
      tick();
    }
    expect(walker.moving).toBe(true);
    expect([walker.facing, stander.facing]).toEqual(["right", "left"]);
    while (walker.x < 55) {
      tick();
    }
    // Just past the other one: still walking right, but looking back at it.
    expect(walker.moving).toBe(true);
    expect([walker.facing, stander.facing]).toEqual(["left", "right"]);
    while (walker.x < 75) {
      tick();
    }
    // Far away again: the walker looks where it walks.
    expect(walker.facing).toBe("right");
  });
});
