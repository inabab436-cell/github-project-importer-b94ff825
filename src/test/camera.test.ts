import { describe, expect, it } from "vitest";
import { WORLD, cameraTransform, followCamera, panCamera, walkTarget } from "@/components/plaza/camera";
import { step } from "@/components/plaza/useCrowd";
import type { Agent } from "@/components/plaza/useCrowd";
import { floorTop } from "@/components/plaza/wallLine";

describe("plaza camera", () => {
  it("shows the plaza at its normal size, never zoomed", () => {
    expect(cameraTransform({ x: 50, y: 50 })).not.toContain("scale");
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
    expect(panCamera({ x: 50, y: 50 }, 10, 5, view)).toEqual({ x: 40, y: 45 });
    expect(panCamera({ x: 50, y: 50 }, 900, 900, view)).toEqual({
      x: WORLD.minX + 50,
      y: WORLD.minY + 30,
    });
    expect(panCamera({ x: 50, y: 50 }, -900, -900, view)).toEqual({ x: WORLD.maxX - 50, y: 70 });
    // A focus parked past the visible range (character at the edge) responds to the drag at once.
    expect(panCamera({ x: 196, y: 50 }, 10, 0, view).x).toBe(140);
  });

  it("eases towards the character instead of jumping", () => {
    const start = { x: 50, y: 50 };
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
