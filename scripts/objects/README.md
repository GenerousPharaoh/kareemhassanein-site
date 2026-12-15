# Case study objects

The six links on `/work` use transparent renders. When motion is enabled and WebGL 2 is available, the selected object moves into a detail of the case header. The links work before the scene loads and when scripting is off.

## Rebuild the assets

Run from the repository root with the project dependencies installed and a C++20 compiler available. The following example uses Clang on Windows.

```powershell
node scripts/objects/atlas.mjs
clang++ -std=c++20 -O3 -march=native -Wall -Wextra -Wpedantic -Werror -pthread scripts/objects/scene.cpp -o output/objects/render.exe
.\output\objects\render.exe 128 750
node scripts/objects/pack.mjs 750
```

The renderer accepts samples per pixel and image width. Pass the same width to the packing script. The committed images use 128 samples and measure 750 by 600 pixels. Intermediate buffers stay under `output/objects`. The website serves the files in `public/objects`. Its production build needs only those generated files.

## Shared artwork and geometry

`atlas.mjs` combines the project captures in `public/work-media` with four original KinetiKare illustrations and a crop of the temple tower from the Cambodia journal. The still renderer uses the decoded texture used by WebGL. The tower fills the travel stamp during the transition.

`scene.cpp` renders each object and exports the same meshes, materials, lighting data and camera to the browser. Keep the vertex layout in `glb.hpp` in sync with `src/components/work/objects/viewport.ts`. The scene uses the adjacent `atlas.webp` as an external texture.

The DST2 surface uses the complete print from the first glove in `product--phone-1170`. The stations in `dst2.hpp` use that photograph's pixel coordinates, from row 400. Endorphins uses the full booking screen and matches its inner bezel. Both models store their resting yaw in `extras.straighten` so the vertex shader can remove it at the end of the turn.

The phone in `cover.ts` shows the same product, booking screen or stamp sheet on the card, in the header and in Next case. The travel still is the frame at 2.60 seconds in `travel-journal/travels-scroll--phone.mp4`, exported at 390 and 720 pixels wide as `public/objects/travel-stamps-{width}.{avif,webp}`. The stamp uses the desktop crop and rotation in `stamp.json` for its print and the phone coordinates in `landing.ts` for its position.

The clinic plates use the first frame of the drifting wall. The globe and Folio folder use the homepage renderer in `src/components/home/studies`. The globe meets the foreign accounts link and the folder releases its top listing into the first job on the shortlist.

When a case capture changes, check `landing.ts` against the new still. Verify the phone and desktop layouts in both directions, including the first frame of playback and the scroll position on Back.

Run `node scripts/objects/previews.mjs` after changing the scene, homepage posters, project photographs or films. This rebuilds the picker, case index and menu images, the small Selected work stills and the separate meshes and prints for the homepage and case transitions.
