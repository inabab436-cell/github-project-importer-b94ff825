<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Plaza

- Plaza scene: never a flat picture. src/components/plaza/PlazaScene.tsx draws one stage per orientation from src/components/plaza/sceneLayers.ts (sky, floor, wall, then each decoration as its own file in src/assets/plaza/<orientation>/, positioned in % of the stage); characters go inside #characters-layer and HUD inside #ui-layer in src/routes/index.tsx. Why: the user edits single elements later, so new art is added as a new layer, never baked into another.
- Characters: 2D sprites split into six stacked same-canvas parts (leg-l, leg-r, body, arm-l, arm-r, head) listed in src/components/plaza/characterParts.ts and rigged with CSS keyframes (idle/walk/wave) in Character.tsx; a new skin ships the same six parts. Movement and look-at in useCrowd.ts (look-at flips the whole sprite, walking or not: a flipped head part shows cut-outs); characters never push each other (others are real users); overlap is layered by depth (zIndex from y), positioned in % with depth scaling. Why: user wants non-3D, animation-ready, editable characters.
- World and camera: the world opens at normal size (zoom 1) and only the user changes the zoom. The stage (centre bay, 0..100 stage units) keeps its cover size (--plaza-sw / --plaza-sh in src/styles.css); the world around it is bigger than the screen: layers flagged `wings` in sceneLayers.ts are drawn again mirrored in a left and right bay (x -100..200), and sky-upper/stars sit above y = 0 (SKY_EXTRA). #camera (.plaza-world) in src/routes/index.tsx wraps the scene and #characters-layer and is slid and scaled (user zoom, transform-origin 0 0) by one CSS transform from src/components/plaza/camera.ts (focus eased towards "me" in useCrowd.ts, clamped to the world edges in CSS); #ui-layer stays outside it. Why: the user wants a big plaza at normal size; anything that belongs to the world must move with the camera, the HUD must not.
- Hand gestures: src/components/plaza/usePlazaGestures.ts owns every pointer/wheel handler of the plaza root: a moved press calls panBy; pinch and wheel (native non-passive listener) call zoomBy (no on-screen zoom buttons: the user had them removed) (useCrowd.ts → panCamera / zoomCamera in camera.ts); both stop the camera following "me" until the next walkTo; an unmoved press is a tap-to-walk. Zoom limits live in camera.ts (MAX_ZOOM in; minZoom out = the whole world fits on screen, centred where smaller than it, over the .plaza-root backdrop). Drags and zooms are passed in View units (screen px over the stage's unzoomed layout size; zoom anchor = offset from mid-screen) and camera.ts maps them to the world from camera state; only a tap reads the stage's getBoundingClientRect. Why: free hand zoom in both orientations; the on-screen box is stale between renders and made the pinch drift.
- Wall boundary: src/components/plaza/wallLine.ts holds the wall's base line per orientation (measured from wall.webp, mirrored into the side bays); walkTarget (camera.ts) and step (useCrowd.ts) both clamp feet to it. Why: the wall is curved, so one fixed height lets characters climb it; re-measure the line whenever the wall layer is re-cut or moved.
- Floor lines: the gold lines joining the two painted sets of floor lines are an SVG layer (FloorLines in PlazaScene.tsx, points per orientation in floorLines.ts, in floor.webp pixels) drawn only in the two side bays, on top of the floor layer. Why: the centre bay has the circle in that gap, the side bays do not; re-measure the points whenever the floor layer is re-cut.
- src/assets/plaza/source/ holds the original flat drawings as masters only; never import them in the app. Why: they are the reference when a layer is re-cut.


## Linting

The `lint` script runs ESLint, then Oxlint with the strict rule set in
`tools/oxlint/strict.ts`, which `oxlint.config.ts` loads. Run it after
changing code and fix each finding in the code: do not disable a rule, add an
ignore, or add a cast to make it pass. The set is stricter than a usual React
setup: no `as` casts, `any` or `console`; named imports, not `import * as`;
return types on exports; braces on every `if`; explicit conditions
(`value !== null`, not `value`). Some rules read types, so fix type errors
first. `oxlint.config.ts` turns off the rules the starter files and
`src/components/ui/` break as shipped: add nothing to those lists. Oxlint
skips the files Lovable Cloud and Lovable Auth generate under
`src/integrations/`. Both tools skip the Lovable Emails files
(`src/routes/lovable/email/`, `src/routes/email/unsubscribe.ts`,
`src/lib/email-templates/`), companion apps (`expo/`, `mobile/`, `desktop/`),
`.lovable/` and agent tooling folders. The script reports ESLint errors only;
formatting is a warning, which `bunx eslint .` shows and `bunx eslint --fix .`
applies. Oxlint runs only after ESLint passes. When Lovable reports a `lint`
build error, that is this script failing after your last edit. The rules
belong to this project, so change one only when the user asks for a different
standard. Only Oxlint loads `tools/oxlint/`, `@cloudflare/oxlint-config`,
`@oxlint/plugins` and `oxlint-tsgolint`, so keep them even when a tool reports
them unused.
