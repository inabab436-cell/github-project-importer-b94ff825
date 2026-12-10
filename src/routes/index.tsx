import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { PlazaScene } from "@/components/plaza/PlazaScene";
import { FIRST_PAINT } from "@/components/plaza/sceneLayers";
import { Character } from "@/components/plaza/Character";
import { useCrowd } from "@/components/plaza/useCrowd";
import { cameraTransform } from "@/components/plaza/camera";
import type { Agent } from "@/components/plaza/useCrowd";

const a = (
  id: string,
  skin: Agent["skin"],
  x: number,
  y: number,
  facing: Agent["facing"],
  bubble?: string,
): Agent => ({ id, skin, x, y, tx: x, ty: y, facing, moving: false, bubble });
const START: Array<Agent> = [
  a("me", "boyBlack", 50, 62, "right"),
  a("girlBlack", "girlBlack", 68, 58, "left", "Hello! 💜"),
  // a small group standing together
  a("boyWhite", "boyWhite", 44, 84, "right"),
  a("girlPink", "girlPink", 54, 85, "left"),
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Elissa Fan Plaza — Album 14" },
      { name: "description", content: "The virtual fan plaza of Elissa, celebrating Album 14." },
      { property: "og:title", content: "Elissa Fan Plaza — Album 14" },
      {
        property: "og:description",
        content: "The virtual fan plaza of Elissa, celebrating Album 14.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preload",
        as: "image",
        href: FIRST_PAINT.landscape,
        media: "(orientation: landscape)",
        fetchPriority: "high",
      },
      {
        rel: "preload",
        as: "image",
        href: FIRST_PAINT.portrait,
        media: "(orientation: portrait)",
        fetchPriority: "high",
      },
    ],
  }),
  component: Index,
});

/** Pixels a press must move before it counts as a drag rather than a tap. */
const DRAG_START = 6;

function Index() {
  const { agents, camera, walkTo, panBy } = useCrowd(START);
  const stageRef = useRef<HTMLDivElement>(null);
  // Hand drag: a press that moves more than a few pixels slides the plaza instead of walking.
  const dragRef = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const draggedRef = useRef(false);
  const endDrag = (): void => {
    draggedRef.current = dragRef.current?.moved === true;
    dragRef.current = null;
  };
  return (
    <main
      className="plaza-root relative h-dvh w-full touch-none overflow-hidden bg-background"
      onPointerDown={(e) => {
        draggedRef.current = false;
        dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      }}
      onPointerMove={(e) => {
        const drag = dragRef.current;
        const stage = stageRef.current;
        if (drag === null || drag.id !== e.pointerId || stage === null) {
          return;
        }
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < DRAG_START) {
          return;
        }
        if (!drag.moved) {
          drag.moved = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const r = stage.getBoundingClientRect();
        panBy((dx / r.width) * 100, (dy / r.height) * 100, {
          w: (e.currentTarget.clientWidth / r.width) * 100,
          h: (e.currentTarget.clientHeight / r.height) * 100,
        });
        drag.x = e.clientX;
        drag.y = e.clientY;
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClick={(e) => {
        if (draggedRef.current) {
          draggedRef.current = false;
          return;
        }
        // Tap anywhere on the floor to walk; the point is measured against the stage (centre bay).
        const stage = stageRef.current;
        if (stage === null) {
          return;
        }
        const r = stage.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100,
          y = ((e.clientY - r.top) / r.height) * 100;
        if (y > 25) {
          walkTo(x, y);
        }
      }}
    >
      {/* Camera: the whole world (scene + characters) slides to follow "me" or the dragging hand; the HUD stays put */}
      <div id="camera" className="plaza-world" style={{ transform: cameraTransform(camera) }}>
        {/* Scene layer: sky, floor, wall and every decoration are separate layers */}
        <PlazaScene />
        {/* Characters layer: positions are in % of the stage and may reach into the side bays */}
        <div id="characters-layer" ref={stageRef} className="absolute inset-0">
          {agents.map((p) => (
            <Character
              key={p.id}
              skin={p.skin}
              name={p.id === "me" ? "Me" : p.id}
              x={p.x}
              y={p.y}
              facing={p.facing}
              action={
                p.moving ? "walk" : p.bubble !== undefined && p.bubble !== "" ? "wave" : "idle"
              }
              selected={p.id === "me"}
              bubble={p.bubble}
            />
          ))}
        </div>
      </div>
      <div id="ui-layer" className="pointer-events-none absolute inset-0">
        <h1 className="elissa-name absolute left-[4%] top-[2.5%]">Elissa</h1>
      </div>
    </main>
  );
}
