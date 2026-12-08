# Color output

How colour is handled in ris-framework-ts today (branch `0.4.0` working tree).

## Goals

- Work in **linear** light in the main render target and in material shaders.
- **Material shaders never convert gamma** (no encode/decode in unlit / lit / sprite materials).
- Encode to sRGB **once**, at present, when the renderer asks for it: WebGL in the blit shader (`linearToSrgb`), WebGPU through the sRGB view of the canvas texture.
- Keep texture colour spaces explicit per texture (`ColorSpace` / format).

## Output color space

`renderer.outputColorSpace` (`OutputColorSpace` in `src/api/gpu/rendering/enums.ts`):

| Value | Default? | Behaviour |
|-------|----------|-----------|
| `NONE` | **yes** | Blit passes sampled values through (no encode). |
| `SRGB` | | Main RT is `RGBA8_UNORM_SRGB` (hardware encodes on write, sampling returns linear). The blit then encodes for the screen. |

Configured via `IFrameworkConfiguration.outputColorSpace` and at runtime with `renderer.outputColorSpace`. Changing it recreates the main render target at the end of the next frame.

`preferredTextureFormat` follows `outputColorSpace` (`RGBA8_UNORM_SRGB` when `SRGB`, else `RGBA8_UNORM`) for **content loading** and for the main render target.

## Main render target

The main RT is **`TextureFormat.RGBA8_UNORM_SRGB`** when `outputColorSpace` is `SRGB` (`SRGB8_ALPHA8` on WebGL2, `rgba8unorm-srgb` on WebGPU), and **`TextureFormat.RGBA8_UNORM`** otherwise. Scene shaders still write linear values; with the sRGB format the hardware encodes them on write, so the 8 bits follow the sRGB curve.

## Blit (final encode)

Pipelines: `WebGlMainRenderTargetRenderPipeline` (`shaders/glsl/main_render_target_fs.glsl`) and `WebGpuMainRenderTargetRenderPipeline` (`shaders/wgsl/main_frame_buffer.wgsl`).

Shared interface: `IMainRenderTargetRenderPipeline`

| Property | Default | Role |
|----------|---------|------|
| `outputColorSpace` | `NONE` | See below. |
| `flipY` | WebGL `true`, WebGPU `false` | Vertical flip for the default framebuffer origin (WebGL bottom-left). |

Uniform buffers are 16 bytes (std140 / uniform alignment). WebGL: `[flipY, colorConversion, pad, pad]`. WebGPU: `[flipY, pad, pad, pad]`.

- **WebGL, `SRGB`:** sampling the sRGB main RT returns linear values; the default framebuffer does not encode, so the blit shader encodes with `linearToSrgb()` when `u_colorConversion` is set.
- **WebGPU, `SRGB`:** the canvas is configured with an `rgba8unorm-srgb` view format; the blit draws through that view (hardware encodes). The shader has no colour-conversion uniform.
- **`NONE`:** passthrough to a linear canvas / framebuffer.

## Textures and sampling

- Per-texture **`ColorSpace`** (`LINEAR` / `SRGB`) and format (`RGBA8_UNORM` vs `RGBA8_UNORM_SRGB`, plus compressed `*_SRGB` variants).
- An **sRGB format** texture is decoded to linear by the GPU when sampled.
- **KTX2**: follows the file’s transfer function (OETF) unless an explicit `colorSpace` / format override is set on the descriptor.
- Factories / loaders use `preferredTextureFormat` (and thus `outputColorSpace`) when no explicit format is given.

## Texture views

`IGraphicsDeviceFeatures.supportsTextureView`:

| Backend | Value | Behaviour |
|---------|-------|-----------|
| WebGPU | `true` | Native `GPUTexture.createView`; views cached on `ATexture2D`. |
| WebGL2 | `false` | `ITextureDescriptor.viewFormats` (non-empty) throws in `ATexture2D`’s constructor; `getTextureView` / `defaultTextureView` throw. Attach `RenderPassColorAttachment.texture` only. |

`ARenderer` sets `attachment.view` only when `graphicsDevice.features.supportsTextureView` is true (default linear view of the main RT on WebGPU).

## Flow

```mermaid
flowchart LR
  subgraph content [Content]
    Img[Image / KTX2]
    Tex["Texture format
LINEAR or SRGB"]
    Img --> Tex
  end

  subgraph sample [Sampling]
    Tex -->|sRGB format| Dec[GPU decode to linear]
    Tex -->|linear format| Lin[Sample as-is]
    Dec --> Shaders
    Lin --> Shaders
  end

  subgraph scene [Scene]
    Shaders["Material shaders
(no encode/decode)"]
    MRT["Main RT
UNORM or UNORM_SRGB"]
    Shaders --> MRT
  end

  subgraph present [Present]
    Blit["Blit pipeline
GLSL / WGSL"]
    MRT --> Blit
    Blit -->|outputColorSpace NONE| Out1[Passthrough to canvas]
    Blit -->|outputColorSpace SRGB| Out2["WebGL: linearToSrgb in the shader
WebGPU: sRGB canvas view"]
    Out2 --> Canvas[Canvas / swap chain]
    Out1 --> Canvas
  end
```

## Known gaps

- **CPU colours** (clear colour, material colour uniforms, etc.) are **not** linearized — there is no `Color.toLinear()` (or similar) yet. If you feed 8-bit sRGB hex values into a linear RT with `outputColorSpace = SRGB`, highlights/lit results can look wrong until those values are converted on the CPU or authored as linear.
- Some texture creation paths still default **`COPY_DST`** in usage flags in ways that may be broader than needed; that is unrelated to colour but left as an outstanding cleanup.

## Key files

- `src/api/gpu/rendering/enums.ts` — `OutputColorSpace`
- `src/api/gpu/enums.ts` — `ColorSpace`
- `src/core/rendering/ARenderer.ts` — main RT creation, `outputColorSpace` setter
- `src/api/gpu/rendering/render-pipelines/IMainRenderTargetRenderPipeline.ts`
- `shaders/glsl/main_render_target_fs.glsl`, `shaders/wgsl/main_frame_buffer.wgsl`
- `src/api/gpu/IGraphicsDeviceFeatures.ts` — `supportsTextureView`
- `../src/api/gpu/texture/ATexture2D.ts` — `ATexture2D` view cache / viewFormats gate
