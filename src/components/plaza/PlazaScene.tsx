import type { ReactElement } from "react";
import { SCENES } from "./sceneLayers";
import type { Orientation } from "./sceneLayers";

// One stage per orientation. It covers the screen like the old flat picture did, but is built from separate layers.
function Stage({ orientation }: { orientation: Orientation }): ReactElement {
  const scene = SCENES[orientation];
  const ratio = scene.width / scene.height;
  const show = orientation === "portrait" ? "hidden portrait:block" : "block portrait:hidden";
  return (
    <div
      className={`plaza-stage ${show}`}
      data-orientation={orientation}
      style={{
        width: `max(100cqw, calc(100cqh * ${ratio}))`,
        height: `max(100cqh, calc(100cqw / ${ratio}))`,
      }}
    >
      {scene.layers.map((l) => (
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
          className="plaza-layer"
          style={{ left: `${l.x}%`, top: `${l.y}%`, width: `${l.w}%`, height: `${l.h}%` }}
        />
      ))}
    </div>
  );
}

export function PlazaScene(): ReactElement {
  return (
    <div
      id="scene-layer"
      role="img"
      aria-label="Fan plaza"
      className="absolute inset-0 overflow-hidden"
    >
      <Stage orientation="landscape" />
      <Stage orientation="portrait" />
    </div>
  );
}
