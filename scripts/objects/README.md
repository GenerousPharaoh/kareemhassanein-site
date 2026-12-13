# Case study objects

The five links on `/work` use transparent renders. When motion is enabled and WebGL 2 is available, the selected object moves into the matching screen in the case study. The links work before the scene loads and when scripting is off.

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

`atlas.mjs` combines the project captures in `public/work-media` with four original KinetiKare illustrations and a crop of the temple tower from the Cambodia journal. The still renderer uses the decoded texture used by WebGL. The tower fills the travel stamp during the transition. The full journal page keeps the original stamp sheet.

`scene.cpp` renders each object and exports the same meshes, materials, lighting data and camera to the browser. Keep the vertex layout in `glb.hpp` in sync with `src/components/work/objects/viewport.ts`. The scene uses the adjacent `atlas.webp` as an external texture.

The DST2 surface uses the complete print from the first glove in `product--phone-1170`. The stations in `dst2.hpp` use that photograph's pixel coordinates, from row 400. The desktop image crops the wrist, so the destination uses the full projected height and a separate lower clip. Endorphins uses the full booking screen and matches its inner bezel. Both models store their resting yaw in `extras.straighten` so the vertex shader can remove it at the end of the turn.

When a case capture changes, check `landing.ts` against the corresponding screen. The stamp crop and rotation in `stamp.json` position both its artwork and its destination. Check phone and desktop navigation in both directions after a rebuild.
