import type { TextureFormat } from "./TextureFormat.ts";
import type { TextureUsage } from "./TextureUsage.ts";
import type { vec2 } from "gl-matrix";
import type { ColorSpace } from "../enums.ts";
import type { IGpuCommandEncoder } from "../IGpuCommandEncoder.ts";

/** The cube texture data descriptor for one mip level (six faces). */
export interface ICubeTextureDataDescriptor {
    /** The positive X face data. */
    positiveX: Uint8Array;
    /** The negative X face data. */
    negativeX: Uint8Array;
    /** The positive Y face data. */
    positiveY: Uint8Array;
    /** The negative Y face data. */
    negativeY: Uint8Array;
    /** The positive Z face data. */
    positiveZ: Uint8Array;
    /** The negative Z face data. */
    negativeZ: Uint8Array;
}

/** The texture descriptor. Every field is optional; factories fill in the defaults for missing fields. */
export interface ITextureDescriptor {

    /**
     * The command encoder to use instead of the default command encoder.
     * If not specified, the main command encoder is used.
     *
     * Intended for advanced usage scenarios.
     *
     * @internal
     */
    commandEncoder?: IGpuCommandEncoder;

    /**
     * The texture width in pixels. Required by textures; must be greater than 0.
     * By default, undefined.
     */
    width?: number;

    /**
     * The texture height in pixels. Required by textures; must be greater than 0.
     * By default, undefined.
     */
    height?: number;

    /**
     * The number of layers of a texture array. Ignored by 2D textures.
     * By default, undefined, which uses the length of {@link dataArray}. A texture array needs at least one layer.
     */
    layers?: number;

    /**
     * The texture format. When loading texture preferred format can be set.
     * This overrides framework preferred color space when loading or ktx2 transcoding.
     * By default, it is UNDEFINED.
     */
    textureFormat?: TextureFormat;

    /**
     * The view formats to use for texture view.
     * In WebGPU view formats define which view formats can be used.
     * WebGL2 does not support texture views (`supportsTextureView` is false); `viewFormats` other than the texture format are only usable on WebGPU.
     * The texture format itself is always a valid view format.
     * By default, undefined (only the texture format).
     */
    viewFormats?: TextureFormat[];

    /** The preferred color space. By default, undefined: KTX2 files follow their own color space, other images use the renderer's outputColorSpace (SRGB → sRGB formats, NONE → linear formats). */
    preferredColorSpace?: ColorSpace;

    /**
     * The texture usage.
     * By default, it is TEXTURE_BINDING | COPY_DST.
     */
    textureUsage?: TextureUsage;

    /** The texture label, used as the label of the GPU texture. By default, undefined. */
    label?: string;

    /**
     * The data per mip level for a 2d texture.
     * By default, it is undefined.
     */
    data?: Uint8Array[];

    /**
     * The data per layer, per mip level for a 2D texture array (`dataArray[layer][mipLevel]`). Ignored by 2D textures.
     * By default, it is undefined.
     */
    dataArray?: Uint8Array[][];

    /**
     * The data per mip level for a cube texture (`dataCube[mipLevel]`). Ignored by 2D textures.
     * By default, it is undefined.
     */
    dataCube?: ICubeTextureDataDescriptor[];

    /**
     * If defined, creates texture with given number of mipmap levels.
     * Overrides generateMipmaps or level count from data.
     */
    mipmapLevels?: number;

    /**
     * Should mipmaps be generated.
     * By default, it is false. Supported for `RGBA8_UNORM` and `RGBA8_UNORM_SRGB`.
     * Other WebGPU formats throw.
     */
    generateMipmaps?: boolean;

    /**
     * The block size of a texture, which must be set for compressed textures.
     * By default, it is undefined.
     */
    blockSize?: vec2;
}
