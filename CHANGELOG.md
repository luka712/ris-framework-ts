# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
An unreleased version is dated `{{YYYY-MM-DD}}`; the publish pipeline fills in the date when it is merged to `main`.

## [0.7.0] - {{YYYY-MM-DD}}

### Breaking changes

- Public API now uses the ris-ktx2 types `Ktx2Texture` and `Ktx2Factory` instead of `IKtx2Texture` and `IKtx2Factory`.
- `TextureFormat`, `ColorSpace`, and `OutputColorSpace` string values are now lowercase kebab-case, for example `"rg8-unorm"`.
- `GpuBackend` values are now strings instead of numbers: `"default"`, `"web-gpu"`, and `"web-gl"`.

### Added

- `TextureFormatInfo` in the framework.
- API docs are published to GitHub Pages, and TSDoc recognizes the `@ai-generated` tag.

### Changed

- Depends on the published `ris-ktx2` 0.6.0 as an external dependency.

### Fixed

- Basis transcoding errors now throw an error naming the error code and target format.
- Basis textures no longer auto-select PVRTC1, which ris-ktx2 cannot transcode to; PVRTC-only devices use RGBA32.
- `ContentManager.loadTexture2DArrayAsync()` creates a 2D texture array with all layers of a KTX2 file.
- `Framework.initializeAsync()` waits for the KTX2 factory to initialize.

## [0.6.0] - 2026-12-19

### Added

- Single and two channel sprite pipelines for R and RG textures.
- `ISpriteBatchDescriptor` with optional `createPipeline`, `sampler` and `projectionViewBuffer`. With a `projectionViewBuffer`, no default camera is created.
- Frame end listeners on the framework.
- Basis Universal transcoding to `BC1_RGB` and `ETC2_RGB8`.
- WebGL2 upload of packed formats such as `RGB565_UNORM`, `RGBA4_UNORM` and `RGB10A2_UNORM`.
- Texture format and mip level helpers in `TextureUtilities`.

### Changed

- `TextureUtilities` moved to `src/api/utilities`.
- Unused sprite draw commands release their pipeline after 600 frames.
- Updated `ris-ktx2` to 0.5.0 from npm.

## [0.5.0] - 2026-12-08

### Breaking changes

- The scene is now a node tree under `scene.root`. `ISceneObject`, `SceneMesh` and `TransformNode` are removed; use `MeshNode`, `CameraNode3D`, `SkyboxNode` and the light nodes.
- `PointLight` and `DirectionalLight` have plain `position` and `direction` instead of a transform.
- `AmbientLightFactory` is now `LightsFactory`.

### Added

- Cube textures on WebGL and WebGPU, including loading from KTX2.
- Skybox material and `SkyboxNode`.
- Scene and light nodes.
- `cubeGeometry` and `sphereGeometry`.
- Unlit cube material.

### Changed

- The main render target is sRGB when `outputColorSpace` is `SRGB`; gamma is removed. See [`guides/color-output.md`](guides/color-output.md).
- Updated `ris-ktx2` to 0.4.0.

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
