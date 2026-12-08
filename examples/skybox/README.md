# Skybox

Loads `assets/skybox.ktx2`, a 6-face KTX2 cubemap (1024×1024 faces, Basis Universal), with `framework.content.loadCubeTextureKtx2Async(url)` and draws it with a `SkyboxNode` in a `Scene`. An orbit camera, added as a `CameraNode3D`, lets you look around: drag with the left mouse button, scroll to zoom.

`SkyboxNode` builds its own cube mesh and `SkyboxMaterial`. `scene.update()` gives the material the camera, and `scene.render()` draws skyboxes before meshes. The shader strips the camera translation and puts the cube on the far plane.

Runs on WebGL and WebGPU; the button above the canvas switches backends.

Run `npm run dev:examples` and open `/skybox/`.
