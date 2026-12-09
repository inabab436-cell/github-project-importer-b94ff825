// The album name written on the floor of each side bay, as its own layer.
// x / y / w are % of the stage (the label's centre and its width).
import type { Orientation } from "./sceneLayers";

export const FLOOR_LABEL_TEXT = "ALBUM 14";

export type FloorLabelBox = { x: number; y: number; w: number };

export const FLOOR_LABEL: Record<Orientation, FloorLabelBox> = {
  landscape: { x: 50, y: 80, w: 44 },
  portrait: { x: 50, y: 47, w: 70 },
};
