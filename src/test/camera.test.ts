import { describe, expect, it } from "vitest";
import { WORLD, cameraTransform, followCamera, walkTarget } from "@/components/plaza/camera";

describe("plaza camera", () => {
  it("shows the plaza at its normal size, never zoomed", () => {
    expect(cameraTransform({ x: 50, y: 50 })).not.toContain("scale");
  });

  it("makes the plaza three bays wide with extra sky above", () => {
    expect(WORLD.maxX - WORLD.minX).toBe(300);
    expect(WORLD.minY).toBeLessThan(0);
  });

  it("keeps a character inside the plaza and off the wall when tapping outside", () => {
    const farLeft = walkTarget(-500, 60);
    expect(farLeft.x).toBeGreaterThan(WORLD.minX);
    const farRight = walkTarget(900, 60);
    expect(farRight.x).toBeLessThan(WORLD.maxX);
    expect(walkTarget(150, 60)).toEqual({ x: 150, y: 60 });
    expect(walkTarget(50, 400).y).toBe(100);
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
