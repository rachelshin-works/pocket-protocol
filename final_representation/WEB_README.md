# Spatial exhibition

Open http://localhost:8765/final_representation/ after running this command from the repository root:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Three.js orthographic isometric exhibition with no graphical controls or overlays. Drag to orbit and scroll to zoom. On load and window resize, the camera fits all exhibition objects with a small margin. The combined video loops muted.

The chair uses Folding_Chair_2.stl. A small black fabric pocket with a rounded, sagging bottom is attached to its backrest. Its red LED flashes for five seconds, followed by its green LED for five seconds, repeating. The monitor stands and pocket are modeled in Three.js. Dimensions are compositional references rather than physical scale. Original artwork is unchanged; web-assets/circle.webp is a reduced web copy of circle.png.

For static web hosting, upload this folder with its relative paths intact. No build step or external runtime dependency is needed. The parent-page title link can be removed if hosting this folder separately. This local preview has not been publicly deployed.

Three.js 0.170.0 is vendored under vendor/ (MIT license): https://github.com/mrdoob/three.js/tree/r170
