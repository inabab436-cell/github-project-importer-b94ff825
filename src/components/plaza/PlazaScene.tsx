import type { ReactElement } from "react";
import { SCENES } from "./sceneLayers";
import type { Orientation, SceneLayer } from "./sceneLayers";
import { FLOOR_LABEL, FLOOR_LABEL_TEXT } from "./floorLabel";

function Layers({ layers }: { layers: Array<SceneLayer> }): ReactElement {
  return (
    <>
      {layers.map((l) => (
        <img
          key={l.id}
          data-layer={l.id}
          src={l.src}
          alt=""
          draggable={false}
          loading="lazy"
          decoding="async"
          width={l.pw}
          height={l.ph}
          className={`plaza-layer ${l.id === "stars" ? "plaza-stars" : ""}`}
          style={{ left: `${l.x}%`, top: `${l.y}%`, width: `${l.w}%`, height: `${l.h}%` }}
        />
      ))}
    </>
  );
}

// Hollow (outline-only) lettering printed flat on the floor; the side bays are mirrored, so the CSS flips it back.
function FloorLabel({ orientation }: { orientation: Orientation }): ReactElement {
  const box = FLOOR_LABEL[orientation];
  return (
    <svg
      data-layer="album-label"
      className="plaza-layer plaza-floor-label"
      viewBox="0 0 600 150"
      aria-hidden="true"
      style={{ left: `${box.x - box.w / 2}%`, top: `${box.y}%`, width: `${box.w}%` }}
    >
      <text x="300" y="118" textAnchor="middle" textLength="580" lengthAdjust="spacingAndGlyphs">
        {FLOOR_LABEL_TEXT}
      </text>
    </svg>
  );
}

// One stage per orientation, built from separate layers. The stage is the centre bay of the plaza;
// a mirrored bay on each side (structure and fixtures only) widens it into the full world.
function Stage({ orientation }: { orientation: Orientation }): ReactElement {
  const scene = SCENES[orientation];
  const wings = scene.layers.filter((l) => l.wings === true);
  const show = orientation === "portrait" ? "hidden portrait:block" : "block portrait:hidden";
  return (
    <div className={`plaza-stage ${show}`} data-orientation={orientation}>
      <div className="plaza-bay plaza-bay-left" data-bay="left">
        <Layers layers={wings} />
        <FloorLabel orientation={orientation} />
      </div>
      <div className="plaza-bay plaza-bay-right" data-bay="right">
        <Layers layers={wings} />
        <FloorLabel orientation={orientation} />
      </div>
      <div className="plaza-bay" data-bay="centre">
        <Layers layers={scene.layers} />
      </div>
    </div>
  );
}

export function PlazaScene(): ReactElement {
  return (
    <div id="scene-layer" role="img" aria-label="Fan plaza" className="absolute inset-0">
      <Stage orientation="landscape" />
      <Stage orientation="portrait" />
    </div>
  );
}
