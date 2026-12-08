# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
An unreleased version is dated `{{YYYY-MM-DD}}`; the publish pipeline fills in the date when it is merged to `main`.

## [0.5.0] - {{YYYY-MM-DD}}

Compared with 0.4.0.

### Breaking changes

- The scene is a node tree under `scene.root`; `scene.add` and `scene.remove` take a `Node`. `ISceneObject`, `SceneMesh`, `TransformNode`, `scene.nodes`, `scene.sceneMeshes`, the `scene.camera` setter, `scene.addLight`/`removeLight` and `scene.activeAmbientLight` are removed. Use `MeshNode`, `CameraNode3D`, `SkyboxNode` and the light nodes.
- `PointLight` and `DirectionalLight` have no transform. They have plain `position` and `direction`; `setPosition`/`getPosition` and `setDirection`/`getDirection` are removed.
- The lights factory interface `AmbientLightFactory` is now `LightsFactory`.

### Added

- Cube textures (`ICubeTexture`) on WebGL and WebGPU, with `textureFactory.createCubeTexture`, `createCubeTextureFromKtx2` and `createCubeTextureFacesFromKtx2`.
- `content.loadCubeTextureAsync` (six face images), `loadCubeTextureKtx2Async` and `loadCubeTextureFacesKtx2Async`.
- Skybox material, skybox pipelines and `SkyboxNode` on WebGL and WebGPU, and the skybox example.
- Scene nodes: `Node`, `Node2D`, `Node3D`, `CameraNode3D`, `MeshNode`, `SkyboxNode`, and `AmbientLightNode`, `DirectionalLightNode` and `PointLightNode`.
- `LightsFactory.createDirectionalLight` and `createPointLight`.
- `geometryBuilder.cubeGeometry` and `sphereGeometry`.
- Unlit cube material: `materialFactory.createUnlitCubeMaterial`, sampling a cube texture with the object-space position, and the `unlit_cube` example.

### Changed

- When `outputColorSpace` is `SRGB`, the main render target is `RGBA8_UNORM_SRGB`. Changing `outputColorSpace` recreates it at the end of the next frame. The unused gamma uniform and `linearToGamma` are removed. See [`guides/color-output.md`](guides/color-output.md).
- Updated `ris-ktx2` from 0.3.0 to 0.4.0-dev.21 (npm `next`, built from the development branch).

## [0.4.0] - 2026-11-22

Compared with 0.3.0.

### Breaking changes

- `WindowManager` is now `CanvasManager`, and `WindowBounds` is now `CanvasBounds`.
- `framework.initialize()` is removed; use `initializeAsync()`.
- WebGPU no longer falls back to WebGL.
- Textures use `size: vec2` instead of `width` and `height`; the byte count is now `vramSize`.
- `textureColorSpace` and `renderer.colorSpace` are replaced by `outputColorSpace`. See [`guides/color-output.md`](guides/color-output.md).
- `TextureFormat` members use wgpu-style names, for example `RGBA8_UNORM`.
- `ITextureView` is now `ITextureView2D`; `SwapChainDescriptor` is now `ISwapChainDescriptor`.
- `RenderingBackend` is now `GpuBackend`; `renderer.backend` and `renderer.limits` move to `graphicsDevice.api` and `graphicsDevice.limits`.
- `createRenderPass` moves from the graphics device to the renderer.
- `IUniformBuffer.update(data)` is split into `write` / `writeSingle` and `update()`.
- KTX2 texture factories default `generateMipmaps` to false.

### Added

- 2D texture arrays on WebGL and WebGPU, including compressed formats on WebGL2.
- Mipmap generation for RGBA8 textures and texture arrays.
- Compute support on WebGPU: `framework.computeContext`, compute passes and `computePipelineFactory`.
- Main and custom render passes, and command encoders on the graphics device.
- Texture views of a single mip or layer.
- `copyTextureToTexture` on the command encoder (WebGPU only).
- Deferred disposal with `queueDispose()`. See [`guides/disposing.md`](guides/disposing.md).
- Canvas resize listeners. See [`guides/resizing.md`](guides/resizing.md).
- `graphicsDevice.limits`, `graphicsDevice.state` and supported texture formats.
- `CpuImageProcessor` resizes and generates mips from raw RGBA8 bytes.
- `#include` in GLSL and WGSL shaders.
- New materials and the `texture_array_2d` and `inspect_texture_mips` examples.

### Changed

- Updated `ris-ktx2` from 0.2.0 to 0.3.0.
- KTX2 textures use the file's color space unless one is passed.
- Clearer texture validation errors.

### Fixed

- Examples hanging after switching backends.
- Event loop starting twice or skipping a frame.
- WebGL rendering with a 0×0 viewport.
- Wrong mip levels in `CpuImageProcessor.generateMipmapsAsync`.

## [0.3.0] - 2026-11-01

Compared with 0.2.0.

### Breaking changes

- Renderable meshes take their transform from `mesh.transform` (a `TransformNode`); `mesh.position`, `rotation`, `scale` and `modelMatrix` are removed.
- Cameras have a `transform`; the `eye`, `target` and `up` properties are replaced by `setEye`/`setTarget`/`setUp` and their getters.
- `PointLight.position` is replaced by `setPosition`/`getPosition`, and `DirectionalLight.direction` by `setDirection`/`getDirection`.
- `ICameraMaterial` is removed; use `IMaterial.camera`.
- `IRenderer.preferredColorSpace` is renamed to `IRenderer.colorSpace`, and the `textureColorSpace` default is now `LINEAR`.
- `PrimitiveStateDescriptor` class is replaced by the `IPrimitiveStateDescriptor` interface; all fields are optional and default to back-face culled, counter-clockwise triangles.
- `UnlitMaterialDescriptor` class is replaced by the `IUnlitMaterialDescriptor` interface (all fields optional).

### Added

- `TransformNode` (with a `Node` parent/child hierarchy), `ISceneObject` and `scene.nodes`; meshes, cameras and lights are scene objects, and parented ones work in world space.
- The `ILight` interface shared by all lights.
- `IMaterial.camera`: materials bind the camera buffers they use.
- `IRenderer.colorSpace` can be switched at runtime.
- `ITextureDescriptor.preferredColorSpace` to choose the color space per texture.

### Changed

- `textureFactory.create` without a format follows the renderer's color space.
- Basis KTX2 textures can be transcoded to PVRTC1 RGB.
- Requires `ris-ktx2` ^0.2.0 (stable).

### Fixed

- `ColorSpace` was not exported from the package entry.
- An explicit `textureFormat` was ignored when loading KTX2 textures.
- `content.loadTexture2DAsync` ignored the descriptor's label and usage.
- ASTC textures were uploaded with the wrong size.
- `OrbitCamera` zoom now checks the real eye-to-target distance against the near and far planes.

## [0.2.0] - 2026-11-01

Compared with `main` (0.1.0).

### Breaking changes

- `FrameworkConfiguration` is no longer exported; pass an `IFrameworkConfiguration` object to `new Framework(...)`.
- `tsyringe` and `reflect-metadata` are removed; services use plain constructor wiring.
- `cameraFactory.createPerspectiveCamera` takes a descriptor object, and every `ICamera` now requires a `positionBuffer`.
- Meshes are split into `IMesh`/`Mesh` (geometry and buffers) and `IRenderableMesh`/`RenderableMesh` (material, index range, sub meshes, transform).
- Materials take a `modelBuffer` owned by the mesh instead of `modelMatrix`, and `renderMesh` takes an `IRenderableMesh`.
- Render pipelines throw when no model buffer is passed.
- Requires `ris-ktx2` 0.2.
- `TextureDescriptor` class is replaced by the `ITextureDescriptor` interface; all fields are optional and factories fill in defaults.

### Added

- `Scene` with `add`/`remove` for meshes, lights and the camera, plus `SceneMesh` for owning a mesh and its materials.
- Lights: `AmbientLight`, `DirectionalLight` and `PointLight`.
- `ForwardBlinnPhongMaterial`, `SpriteMaterial`, and the `ICameraMaterial`/`ILightsMaterial` interfaces.
- Mesh transforms (`position`, `rotation`, `scale`) and sub meshes (`addSubMesh`, `meshFactory.createWithSubMeshes`).
- OBJ/MTL loading through `framework.objLoader`, `ObjParser`, and `content.loadMeshAsync`, `loadUnlitMeshAsync` and `loadBlinnPhongMeshAsync`.
- `geometryBuilder.create(descriptor)` and the exported `BaseGeometry`.
- sRGB compressed texture formats (BC1, BC3, BC7, ETC2), with KTX2 loading choosing sRGB automatically.
- `ColorSpace` enum, the `textureColorSpace` configuration option (default `SRGB`) and `IRenderer.preferredColorSpace`.
- `TextureUtilities.convertToSrgbVariant`, `convertToLinearVariant` and `isSrgbFormat`.
- Examples: `unlit_mesh`, `blinn_phong_mesh` and `sprite_batch`.

### Changed

- `content.loadShaderModule` accepts optional replacement values.
- Textures without a format, and KTX2 textures, follow the configured color space.

### Fixed

- Sprites rendered white because of a stray value in the sprite shader.
- The orthographic camera's default eye was on the wrong side (z = -1).
- A second `Framework` instance reused the default texture and anisotropic-filtering extension from the first.
- A leftover `debugger` statement in WebGL device initialization.
- Swapped BC/S3TC compression flags could select BC7 on GPUs without BPTC support.

## [0.1.0] - 2026-10-08

- Initial release setup. `development` publishes a prerelease on the npm `next` tag. `main` publishes this version on `latest`.
- The package entry is compiled JavaScript and declarations in `dist`. Consumers import `Framework`, `FrameworkConfiguration`, `TextureSamplerFilteringPreset`, and the types formerly published as `ris-framework-api` from `ris-framework` without compiling this repository. Built-in shaders and the browser KTX2 loader are included in that JavaScript.
- `ris-framework-api` is merged into this package under `src/api`. `ris-ktx2` is the only KTX dependency and also provides the KTX2 types; `ris-ktx2-api` is no longer used.
- `FrameworkConfiguration` adds `alpha` and `powerPreference`. `PowerPreferenceType` is exported from the package entry.
- The package license is Apache License 2.0. Copyright 2026 Luka Erkapic.
