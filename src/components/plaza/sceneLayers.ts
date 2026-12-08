// Plaza artwork, taken apart: one entry per layer, listed bottom to top.
// x / y / w / h are % of the stage, so every layer can be moved, resized, swapped or hidden on its own.

import landscape_sky from "@/assets/plaza/landscape/sky.webp";
import landscape_sky_upper from "@/assets/plaza/landscape/sky-upper.webp";
import landscape_stars from "@/assets/plaza/landscape/stars.webp";
import landscape_moon from "@/assets/plaza/landscape/moon.webp";
import landscape_floor from "@/assets/plaza/landscape/floor.webp";
import landscape_circle from "@/assets/plaza/landscape/circle.webp";
import landscape_wall from "@/assets/plaza/landscape/wall.webp";
import landscape_horse from "@/assets/plaza/landscape/horse.webp";
import landscape_notes_left from "@/assets/plaza/landscape/notes-left.webp";
import landscape_notes_right from "@/assets/plaza/landscape/notes-right.webp";
import landscape_note_far_left from "@/assets/plaza/landscape/note-far-left.webp";
import landscape_note_far_right from "@/assets/plaza/landscape/note-far-right.webp";
import landscape_elissa_white from "@/assets/plaza/landscape/elissa-white.webp";
import landscape_elissa_blue from "@/assets/plaza/landscape/elissa-blue.webp";
import landscape_elissa_red from "@/assets/plaza/landscape/elissa-red.webp";
import landscape_lantern_1 from "@/assets/plaza/landscape/lantern-1.webp";
import landscape_lantern_2 from "@/assets/plaza/landscape/lantern-2.webp";
import landscape_lantern_3 from "@/assets/plaza/landscape/lantern-3.webp";
import landscape_lantern_4 from "@/assets/plaza/landscape/lantern-4.webp";
import landscape_pearl_1 from "@/assets/plaza/landscape/pearl-1.webp";
import landscape_pearl_2 from "@/assets/plaza/landscape/pearl-2.webp";
import landscape_pearl_3 from "@/assets/plaza/landscape/pearl-3.webp";
import landscape_pearl_4 from "@/assets/plaza/landscape/pearl-4.webp";
import portrait_sky from "@/assets/plaza/portrait/sky.webp";
import portrait_sky_upper from "@/assets/plaza/portrait/sky-upper.webp";
import portrait_stars from "@/assets/plaza/portrait/stars.webp";
import portrait_moon from "@/assets/plaza/portrait/moon.webp";
import portrait_floor from "@/assets/plaza/portrait/floor.webp";
import portrait_circle from "@/assets/plaza/portrait/circle.webp";
import portrait_wall from "@/assets/plaza/portrait/wall.webp";
import portrait_horse from "@/assets/plaza/portrait/horse.webp";
import portrait_notes_left from "@/assets/plaza/portrait/notes-left.webp";
import portrait_notes_right from "@/assets/plaza/portrait/notes-right.webp";
import portrait_elissa_white from "@/assets/plaza/portrait/elissa-white.webp";
import portrait_elissa_blue from "@/assets/plaza/portrait/elissa-blue.webp";
import portrait_elissa_red from "@/assets/plaza/portrait/elissa-red.webp";
import portrait_lantern_1 from "@/assets/plaza/portrait/lantern-1.webp";
import portrait_lantern_2 from "@/assets/plaza/portrait/lantern-2.webp";
import portrait_lantern_3 from "@/assets/plaza/portrait/lantern-3.webp";
import portrait_lantern_4 from "@/assets/plaza/portrait/lantern-4.webp";
import portrait_pearl_1 from "@/assets/plaza/portrait/pearl-1.webp";
import portrait_pearl_2 from "@/assets/plaza/portrait/pearl-2.webp";
import portrait_pearl_3 from "@/assets/plaza/portrait/pearl-3.webp";
import portrait_pearl_4 from "@/assets/plaza/portrait/pearl-4.webp";

export type SceneLayer = {
  id: string;
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** natural pixel size of the layer file */
  pw: number;
  ph: number;
  /** Also drawn, mirrored, in the two side bays that widen the plaza (structure and fixtures only). */
  wings?: true;
};

/** Extra night sky above the stage, in % of the stage height. */
export const SKY_EXTRA = 35;
export type Scene = { width: number; height: number; layers: Array<SceneLayer> };
export type Orientation = "landscape" | "portrait";

export const SCENES: Record<Orientation, Scene> = {
  landscape: {
    width: 2560,
    height: 1429,
    layers: [
      {
        id: "sky",
        src: landscape_sky,
        x: 0.0,
        y: 0.0,
        w: 100.0,
        h: 25.2624,
        pw: 2560,
        ph: 361,
        wings: true,
      },
      {
        id: "sky-upper",
        src: landscape_sky_upper,
        x: 0,
        y: -SKY_EXTRA,
        w: 100,
        h: SKY_EXTRA + 0.2,
        pw: 1280,
        ph: 250,
        wings: true,
      },
      {
        id: "stars",
        src: landscape_stars,
        x: 0,
        y: -SKY_EXTRA,
        w: 100,
        h: SKY_EXTRA + 5,
        pw: 1600,
        ph: 357,
        wings: true,
      },
      {
        id: "moon",
        src: landscape_moon,
        x: 19.8047,
        y: 0.0,
        w: 9.5312,
        h: 11.9664,
        pw: 244,
        ph: 171,
      },
      {
        id: "floor",
        src: landscape_floor,
        x: 0.0,
        y: 51.9244,
        w: 100.0,
        h: 48.0756,
        pw: 2560,
        ph: 687,
        wings: true,
      },
      {
        id: "circle",
        src: landscape_circle,
        x: 29.8828,
        y: 62.6312,
        w: 40.1172,
        h: 35.7593,
        pw: 1027,
        ph: 511,
      },
      {
        id: "wall",
        src: landscape_wall,
        x: 0.0,
        y: 0.07,
        w: 100.0,
        h: 66.69,
        pw: 2560,
        ph: 953,
        wings: true,
      },
      {
        id: "horse",
        src: landscape_horse,
        x: 40.2734,
        y: 22.6032,
        w: 17.4609,
        h: 23.443,
        pw: 447,
        ph: 335,
      },
      {
        id: "notes-left",
        src: landscape_notes_left,
        x: 20.7812,
        y: 32.9601,
        w: 4.4531,
        h: 8.3975,
        pw: 114,
        ph: 120,
      },
      {
        id: "notes-right",
        src: landscape_notes_right,
        x: 73.5156,
        y: 32.0504,
        w: 6.5234,
        h: 9.5871,
        pw: 167,
        ph: 137,
      },
      {
        id: "note-far-left",
        src: landscape_note_far_left,
        x: 0.8203,
        y: 37.7187,
        w: 3.9453,
        h: 9.3072,
        pw: 101,
        ph: 133,
      },
      {
        id: "note-far-right",
        src: landscape_note_far_right,
        x: 95.5859,
        y: 40.7278,
        w: 3.9844,
        h: 7.2078,
        pw: 102,
        ph: 103,
      },
      {
        id: "elissa-white",
        src: landscape_elissa_white,
        x: 4.6875,
        y: 32.1903,
        w: 7.2656,
        h: 33.8698,
        pw: 186,
        ph: 484,
      },
      {
        id: "elissa-blue",
        src: landscape_elissa_blue,
        x: 23.3984,
        y: 30.5108,
        w: 8.6719,
        h: 22.9531,
        pw: 222,
        ph: 328,
      },
      {
        id: "elissa-red",
        src: landscape_elissa_red,
        x: 87.8906,
        y: 32.8901,
        w: 5.2344,
        h: 31.2106,
        pw: 134,
        ph: 446,
      },
      {
        id: "lantern-1",
        src: landscape_lantern_1,
        x: 11.9531,
        y: 18.1246,
        w: 7.1875,
        h: 23.0231,
        pw: 184,
        ph: 329,
        wings: true,
      },
      {
        id: "lantern-2",
        src: landscape_lantern_2,
        x: 33.8672,
        y: 17.2848,
        w: 6.9922,
        h: 18.9643,
        pw: 179,
        ph: 271,
        wings: true,
      },
      {
        id: "lantern-3",
        src: landscape_lantern_3,
        x: 59.2578,
        y: 17.2848,
        w: 7.1094,
        h: 18.8244,
        pw: 182,
        ph: 269,
        wings: true,
      },
      {
        id: "lantern-4",
        src: landscape_lantern_4,
        x: 80.7031,
        y: 18.0546,
        w: 7.4609,
        h: 22.1134,
        pw: 191,
        ph: 316,
        wings: true,
      },
      {
        id: "pearl-1",
        src: landscape_pearl_1,
        x: 9.7656,
        y: 6.648,
        w: 7.6563,
        h: 14.0658,
        pw: 196,
        ph: 201,
        wings: true,
      },
      {
        id: "pearl-2",
        src: landscape_pearl_2,
        x: 32.7734,
        y: 5.7383,
        w: 7.0312,
        h: 12.3163,
        pw: 180,
        ph: 176,
        wings: true,
      },
      {
        id: "pearl-3",
        src: landscape_pearl_3,
        x: 60.4688,
        y: 6.0182,
        w: 7.0703,
        h: 12.0364,
        pw: 181,
        ph: 172,
        wings: true,
      },
      {
        id: "pearl-4",
        src: landscape_pearl_4,
        x: 82.5391,
        y: 7.1379,
        w: 7.7734,
        h: 13.5759,
        pw: 199,
        ph: 194,
        wings: true,
      },
    ],
  },
  portrait: {
    width: 1440,
    height: 2580,
    layers: [
      {
        id: "sky",
        src: portrait_sky,
        x: 0.0,
        y: 0.0,
        w: 100.0,
        h: 14.3798,
        pw: 1440,
        ph: 371,
        wings: true,
      },
      {
        id: "sky-upper",
        src: portrait_sky_upper,
        x: 0,
        y: -SKY_EXTRA,
        w: 100,
        h: SKY_EXTRA + 0.2,
        pw: 720,
        ph: 451,
        wings: true,
      },
      {
        id: "stars",
        src: portrait_stars,
        x: 0,
        y: -SKY_EXTRA,
        w: 100,
        h: SKY_EXTRA + 5,
        pw: 1440,
        ph: 1032,
        wings: true,
      },
      {
        id: "moon",
        src: portrait_moon,
        x: 13.8889,
        y: 4.9612,
        w: 13.6806,
        h: 5.1938,
        pw: 197,
        ph: 134,
      },
      {
        id: "floor",
        src: portrait_floor,
        x: 0.0,
        y: 24.186,
        w: 100.0,
        h: 75.814,
        pw: 1440,
        ph: 1956,
        wings: true,
      },
      {
        id: "circle",
        src: portrait_circle,
        x: 22.3611,
        y: 39.3023,
        w: 56.1111,
        h: 15.6202,
        pw: 808,
        ph: 403,
      },
      {
        id: "wall",
        src: portrait_wall,
        x: 0.0,
        y: 0.0388,
        w: 100.0,
        h: 31.0078,
        pw: 1440,
        ph: 800,
        wings: true,
      },
      {
        id: "horse",
        src: portrait_horse,
        x: 38.4028,
        y: 14.0698,
        w: 21.0417,
        h: 9.3023,
        pw: 303,
        ph: 240,
      },
      {
        id: "notes-left",
        src: portrait_notes_left,
        x: 15.8333,
        y: 18.062,
        w: 6.0417,
        h: 3.4109,
        pw: 87,
        ph: 88,
      },
      {
        id: "notes-right",
        src: portrait_notes_right,
        x: 77.2222,
        y: 17.5969,
        w: 7.7778,
        h: 3.6047,
        pw: 112,
        ph: 93,
      },
      {
        id: "elissa-white",
        src: portrait_elissa_white,
        x: 0.0,
        y: 17.6357,
        w: 6.6667,
        h: 13.2171,
        pw: 96,
        ph: 341,
      },
      {
        id: "elissa-blue",
        src: portrait_elissa_blue,
        x: 18.75,
        y: 17.0155,
        w: 10.8333,
        h: 9.2248,
        pw: 156,
        ph: 238,
      },
      {
        id: "elissa-red",
        src: portrait_elissa_red,
        x: 93.75,
        y: 17.907,
        w: 6.25,
        h: 12.4806,
        pw: 90,
        ph: 322,
      },
      {
        id: "lantern-1",
        src: portrait_lantern_1,
        x: 5.625,
        y: 13.2171,
        w: 8.75,
        h: 7.7907,
        pw: 126,
        ph: 201,
        wings: true,
      },
      {
        id: "lantern-2",
        src: portrait_lantern_2,
        x: 31.0417,
        y: 12.2093,
        w: 8.8194,
        h: 7.1705,
        pw: 127,
        ph: 185,
        wings: true,
      },
      {
        id: "lantern-3",
        src: portrait_lantern_3,
        x: 60.7639,
        y: 12.2481,
        w: 8.4722,
        h: 7.2093,
        pw: 122,
        ph: 186,
        wings: true,
      },
      {
        id: "lantern-4",
        src: portrait_lantern_4,
        x: 85.4861,
        y: 13.1783,
        w: 8.9583,
        h: 7.8295,
        pw: 129,
        ph: 202,
        wings: true,
      },
      {
        id: "pearl-1",
        src: portrait_pearl_1,
        x: 2.8472,
        y: 8.4109,
        w: 9.5139,
        h: 5.1163,
        pw: 137,
        ph: 132,
        wings: true,
      },
      {
        id: "pearl-2",
        src: portrait_pearl_2,
        x: 29.5139,
        y: 7.7132,
        w: 8.8889,
        h: 4.845,
        pw: 128,
        ph: 125,
        wings: true,
      },
      {
        id: "pearl-3",
        src: portrait_pearl_3,
        x: 61.875,
        y: 7.7907,
        w: 8.9583,
        h: 4.7287,
        pw: 129,
        ph: 122,
        wings: true,
      },
      {
        id: "pearl-4",
        src: portrait_pearl_4,
        x: 87.7083,
        y: 8.3333,
        w: 9.4444,
        h: 5.1938,
        pw: 136,
        ph: 134,
        wings: true,
      },
    ],
  },
};

/** The biggest layer of each scene, fetched first. */
export const FIRST_PAINT: Record<Orientation, string> = {
  landscape: landscape_floor,
  portrait: portrait_floor,
};
