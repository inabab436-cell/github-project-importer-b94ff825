import { describe, expect, it } from "vitest";
import { ZOOM, cameraGoal, followCamera } from "@/components/plaza/camera";

describe("plaza camera", () => {
  it("puts a character standing mid-plaza at the horizontal centre of the screen", () => {
    const fx = 50;
    expect(cameraGoal(fx, 60).x + ZOOM * fx).toBeCloseTo(50);
  });

  it("never shows past the edges of the plaza", () => {
    const min = 100 - 100 * ZOOM;
    for (const [fx, fy] of [
      [0, 0],
      [100, 100],
      [0, 100],
      [100, 26],
    ] as const) {
      const goal = cameraGoal(fx, fy);
      expect(goal.x).toBeGreaterThanOrEqual(min);
      expect(goal.x).toBeLessThanOrEqual(0);
      expect(goal.y).toBeGreaterThanOrEqual(min);
      expect(goal.y).toBeLessThanOrEqual(0);
    }
  });

  it("eases towards the character instead of jumping", () => {
    const start = { x: 0, y: 0 };
    const goal = { x: -30, y: -20 };
    const next = followCamera(start, goal, 0.016);
    expect(next.x).toBeLessThan(start.x);
    expect(next.x).toBeGreaterThan(goal.x);
    let cam = start;
    for (let i = 0; i < 600; i += 1) {
      cam = followCamera(cam, goal, 0.016);
    }
    expect(cam.x).toBeCloseTo(goal.x, 1);
    expect(cam.y).toBeCloseTo(goal.y, 1);
  });
});
