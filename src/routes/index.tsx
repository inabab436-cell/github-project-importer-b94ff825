import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { PlazaScene } from "@/components/plaza/PlazaScene";
import { FIRST_PAINT } from "@/components/plaza/sceneLayers";
import { Character } from "@/components/plaza/Character";
import { useCrowd } from "@/components/plaza/useCrowd";
import { ZOOM_STEP, usePlazaGestures } from "@/components/plaza/usePlazaGestures";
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

function Index() {
  const crowd = useCrowd(START);
  const { agents, camera } = crowd;
  const stageRef = useRef<HTMLDivElement>(null);
  const gestures = usePlazaGestures(stageRef, crowd);
  return (
    <main
      ref={gestures.rootRef}
      className="plaza-root relative h-dvh w-full touch-none overflow-hidden bg-background"
      onPointerDown={gestures.onPointerDown}
      onPointerMove={gestures.onPointerMove}
      onPointerUp={gestures.onPointerEnd}
      onPointerCancel={gestures.onPointerEnd}
      onClick={gestures.onClick}
    >
      {/* Camera: the whole world (scene + characters) slides to follow "me" or the hand (drag, pinch, wheel); the HUD stays put */}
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
        {/* Zoom buttons: the same zoom as a pinch or the mouse wheel, around the middle of the screen */}
        <div
          className="plaza-zoom pointer-events-auto absolute bottom-[3%] right-[4%]"
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => {
              gestures.zoomStep(ZOOM_STEP);
            }}
          >
            +
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => {
              gestures.zoomStep(1 / ZOOM_STEP);
            }}
          >
            −
          </button>
        </div>
      </div>
    </main>
  );
}
