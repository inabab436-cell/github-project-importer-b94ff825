import { createFileRoute } from "@tanstack/react-router";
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

function Index() {
  const { agents, camera, walkTo } = useCrowd(START);
  return (
    <main className="plaza-root relative h-dvh w-full overflow-hidden bg-background">
      {/* Camera: the whole world (scene + characters) slides to follow "me"; the HUD stays put */}
      <div
        id="camera"
        className="absolute inset-0 origin-top-left will-change-transform"
        style={{ transform: cameraTransform(camera) }}
      >
        {/* Scene layer: sky, floor, wall and every decoration are separate layers */}
        <PlazaScene />
        {/* Characters layer: tap the floor to walk */}
        <div
          id="characters-layer"
          className="absolute inset-0"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * 100,
              y = ((e.clientY - r.top) / r.height) * 100;
            if (y > 25) {
              walkTo(x, y);
            }
          }}
        >
          {agents.map((p) => (
            <Character
              key={p.id}
              skin={p.skin}
              name={p.id === "me" ? "Me" : p.id}
              x={p.x}
              y={p.y}
              facing={p.facing}
              action={p.moving ? "walk" : p.bubble !== undefined && p.bubble !== "" ? "wave" : "idle"}
              selected={p.id === "me"}
              bubble={p.bubble}
            />
          ))}
        </div>
      </div>
      <div id="ui-layer" className="pointer-events-none absolute inset-0">
        <h1 className="elissa-title absolute left-1/2 top-[1.5%] -translate-x-1/2 text-center">
          <span className="elissa-name block">Elissa</span>
          <span className="elissa-album block">Album 14</span>
        </h1>
      </div>
    </main>
  );
}
